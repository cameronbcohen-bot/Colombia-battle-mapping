#!/usr/bin/env python3
"""Daily job scanner.

Reads config.yaml, collects postings from job-board feeds, job APIs and employer
careers pages, scores each one against the fit profile, and writes
../data/jobs.json and ../data/sources.json for the website.

Usage:  python scan.py [--config config.yaml] [--out ../data] [--only NAME]
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import hashlib
import html
import json
import os
import queue
import re
import threading
import sys
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from urllib.parse import quote_plus, urljoin, urlparse

import requests
import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/126.0 Safari/537.36 job-scanner")
TIMEOUT = 25

session = requests.Session()
session.headers.update({"User-Agent": UA, "Accept-Language": "en-GB,en;q=0.9"})


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def fetch(url, method="GET", **kw):
    kw.setdefault("timeout", TIMEOUT)
    last = None
    for attempt in range(2):
        try:
            r = session.request(method, url, **kw)
            if r.status_code in (429, 502, 503, 504) and attempt == 0:
                time.sleep(3)
                continue
            return r
        except requests.RequestException as e:
            last = e
            time.sleep(2)
    raise last


def diag(r):
    """One-line description of an unexpected response, for the sources panel."""
    ctype = (r.headers.get("content-type") or "?").split(";")[0]
    head = WS_RE.sub(" ", TAG_RE.sub(" ", r.text[:600])).strip()[:90]
    return f"HTTP {r.status_code} {ctype} from {r.url[:80]}: {head!r}"


BLOCK_MARKERS = re.compile(r"just a moment|cf-chl|challenge-platform|enable javascript and cookies|"
                           r"access denied|attention required|captcha|are you a robot|request unsuccessful", re.I)


class Renderer:
    """Headless Chromium for pages that refuse plain requests or build their job lists with JavaScript.

    Playwright's sync API must stay on the thread that started it, so a few worker threads
    each own a browser and serve requests from a shared queue.
    """

    def __init__(self, workers=3):
        self.q = queue.Queue()
        self.workers = workers
        self.started = False
        self.available = None
        self.lock = threading.Lock()
        self.count = 0

    def _start(self):
        with self.lock:
            if self.started:
                return
            self.started = True
            try:
                import playwright.sync_api  # noqa: F401
                self.available = True
            except ImportError:
                self.available = False
                log("Playwright not installed: rendering fallback disabled")
                return
            for _ in range(self.workers):
                threading.Thread(target=self._worker, daemon=True).start()

    def _worker(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            kw = {"executable_path": os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}
            browser = p.chromium.launch(**kw)
            ctx = browser.new_context(locale="en-GB", viewport={"width": 1280, "height": 1600},
                                      user_agent=UA.replace(" job-scanner", ""))
            while True:
                url, box, done = self.q.get()
                page = None
                try:
                    page = ctx.new_page()
                    resp = page.goto(url, wait_until="domcontentloaded", timeout=35000)
                    try:
                        page.wait_for_load_state("networkidle", timeout=10000)
                    except Exception:  # noqa: BLE001
                        pass
                    page.wait_for_timeout(1500)
                    html_parts = [page.content()]
                    for fr in page.frames[1:]:  # embedded job boards live in iframes
                        html_parts.append(f'<a href="{fr.url}">frame</a>')
                        try:
                            html_parts.append(fr.content())
                        except Exception:  # noqa: BLE001
                            pass
                    box["result"] = (page.url, "\n".join(html_parts), resp.status if resp else 0)
                except Exception as e:  # noqa: BLE001
                    box["error"] = e
                finally:
                    if page:
                        try:
                            page.close()
                        except Exception:  # noqa: BLE001
                            pass
                    done.set()

    def get(self, url, timeout=70):
        self._start()
        if not self.available:
            raise RuntimeError("renderer unavailable")
        box, done = {}, threading.Event()
        self.q.put((url, box, done))
        if not done.wait(timeout):
            raise RuntimeError("render timed out")
        if "error" in box:
            raise RuntimeError(f"render failed: {str(box['error'])[:80]}")
        with self.lock:
            self.count += 1
        return box["result"]


RENDER = Renderer()


class Page:
    def __init__(self, url, text, status, via):
        self.url, self.text, self.status_code, self.via = url, text, status, via


def get_page(url, render_if_thin=False):
    """GET a page; fall back to the headless browser if blocked, failing, or (optionally) empty."""
    why = None
    try:
        r = fetch(url)
        if r.status_code < 400 and not (r.status_code == 200 and len(r.text) < 3000 and BLOCK_MARKERS.search(r.text)):
            if not (render_if_thin and len(HREF.findall(r.text)) < 15):
                return Page(r.url, r.text, r.status_code, "http")
            why = "thin"
        else:
            why = diag(r)
    except requests.RequestException as e:
        why = str(e)[:100]
    try:
        final, text, status = RENDER.get(url)
        if status and status >= 400 and len(text) < 5000:
            raise RuntimeError(f"browser got HTTP {status}")
        return Page(final, text, status or 200, "browser")
    except Exception as e:  # noqa: BLE001
        if why == "thin":
            return Page(r.url, r.text, r.status_code, "http")
        raise RuntimeError(f"{why}; {e}") from None


# --------------------------------------------------------------------------- helpers

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def clean(text, limit=None):
    if not text:
        return ""
    text = html.unescape(html.unescape(str(text)))
    text = TAG_RE.sub(" ", text)
    text = WS_RE.sub(" ", text).strip()
    if limit and len(text) > limit:
        text = text[:limit].rsplit(" ", 1)[0] + "…"
    return text


def iso_date(value):
    """Best-effort conversion of many date formats to YYYY-MM-DD."""
    if value in (None, "", 0):
        return None
    if isinstance(value, (int, float)):
        v = value / 1000 if value > 1e11 else value
        return datetime.fromtimestamp(v, tz=timezone.utc).date().isoformat()
    s = str(value).strip()
    m = re.match(r"(\d{4}-\d{2}-\d{2})", s)
    if m:
        return m.group(1)
    for fmt in ("%a, %d %b %Y %H:%M:%S %z", "%a, %d %b %Y %H:%M:%S %Z", "%d %b %Y", "%d %B %Y",
                "%B %d, %Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            pass
    return None


def job(title, url, org="", location="", source="", posted=None, deadline=None, body="",
        category=None, apply_url=None):
    return {
        "title": clean(title, 200),
        "url": url,
        "apply_url": apply_url or url,
        "org": clean(org, 120),
        "location": clean(location, 120),
        "source": source,
        "posted": iso_date(posted),
        "deadline": iso_date(deadline),
        "body": clean(body, 4000),
        "category": category,
    }


# --------------------------------------------------------------------------- ATS fetchers

def ats_greenhouse(slug, org, cat):
    r = fetch(f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true")
    r.raise_for_status()
    return [job(j["title"], j["absolute_url"], org, (j.get("location") or {}).get("name", ""),
                f"{org} (Greenhouse)", j.get("first_published") or j.get("updated_at"), None,
                j.get("content", ""), cat)
            for j in r.json().get("jobs", [])]


def ats_lever(slug, org, cat):
    out = []
    for host in ("api.lever.co", "api.eu.lever.co"):
        r = fetch(f"https://{host}/v0/postings/{slug}?mode=json")
        if r.status_code == 200 and isinstance(r.json(), list) and r.json():
            for j in r.json():
                c = j.get("categories") or {}
                out.append(job(j.get("text"), j.get("hostedUrl"), org, c.get("location", ""),
                               f"{org} (Lever)", j.get("createdAt"), None,
                               j.get("descriptionPlain") or j.get("description", ""), cat,
                               apply_url=j.get("applyUrl")))
            return out
    r.raise_for_status()
    return out


def ats_ashby(slug, org, cat):
    r = fetch(f"https://api.ashbyhq.com/posting-api/job-board/{slug}")
    r.raise_for_status()
    return [job(j.get("title"), j.get("jobUrl"), org, j.get("location", ""), f"{org} (Ashby)",
                j.get("publishedAt"), None, j.get("descriptionPlain") or j.get("descriptionHtml", ""),
                cat, apply_url=j.get("applyUrl"))
            for j in r.json().get("jobs", []) if j.get("isListed", True)]


def ats_workable(slug, org, cat):
    r = fetch(f"https://apply.workable.com/api/v1/widget/accounts/{slug}?details=true")
    r.raise_for_status()
    out = []
    for j in r.json().get("jobs", []):
        loc = ", ".join(x for x in (j.get("city"), j.get("country")) if x)
        if j.get("telecommuting"):
            loc = (loc + " (remote)").strip()
        out.append(job(j.get("title"), j.get("url") or j.get("shortlink"), org, loc, f"{org} (Workable)",
                       j.get("published_on") or j.get("created_at"), None, j.get("description", ""), cat,
                       apply_url=j.get("application_url")))
    return out


def ats_smartrecruiters(slug, org, cat):
    out, offset = [], 0
    while offset < 1000:
        r = fetch(f"https://api.smartrecruiters.com/v1/companies/{slug}/postings?limit=100&offset={offset}")
        r.raise_for_status()
        d = r.json()
        for j in d.get("content", []):
            loc = j.get("location") or {}
            out.append(job(j.get("name"), f"https://jobs.smartrecruiters.com/{slug}/{j.get('id')}", org,
                           ", ".join(x for x in (loc.get("city"), loc.get("country", "").upper()) if x),
                           f"{org} (SmartRecruiters)", j.get("releasedDate"), None, "", cat))
        offset += 100
        if offset >= d.get("totalFound", 0):
            break
    return out


def ats_pinpoint(sub, org, cat):
    r = fetch(f"https://{sub}.pinpointhq.com/postings.json")
    r.raise_for_status()
    out = []
    for j in r.json().get("data", []):
        loc = j.get("location") or {}
        out.append(job(j.get("title"), j.get("url"), org, loc.get("name") or loc.get("city", ""),
                       f"{org} (Pinpoint)", None, j.get("deadline_at"),
                       (j.get("description") or "") + " " + (j.get("key_responsibilities") or ""), cat))
    return out


def ats_recruitee(sub, org, cat):
    r = fetch(f"https://{sub}.recruitee.com/api/offers/")
    r.raise_for_status()
    return [job(j.get("title"), j.get("careers_url"), org, j.get("location", ""), f"{org} (Recruitee)",
                j.get("published_at"), None, j.get("description", ""), cat,
                apply_url=j.get("careers_apply_url"))
            for j in r.json().get("offers", [])]


def ats_bamboohr(sub, org, cat):
    r = fetch(f"https://{sub}.bamboohr.com/careers/list", headers={"Accept": "application/json"})
    r.raise_for_status()
    out = []
    for j in r.json().get("result", []):
        loc = j.get("location") or {}
        out.append(job(j.get("jobOpeningName"), f"https://{sub}.bamboohr.com/careers/{j.get('id')}", org,
                       ", ".join(x for x in (loc.get("city"), loc.get("state")) if x), f"{org} (BambooHR)",
                       None, None, "", cat))
    return out


def ats_personio(sub, org, cat):
    r = fetch(f"https://{sub}.jobs.personio.de/xml")
    r.raise_for_status()
    root = ET.fromstring(r.content)
    out = []
    for p in root.iter("position"):
        pid = p.findtext("id")
        body = " ".join(clean(v.findtext("value")) for v in p.iter("jobDescription"))
        out.append(job(p.findtext("name"), f"https://{sub}.jobs.personio.de/job/{pid}", org,
                       p.findtext("office") or "", f"{org} (Personio)", p.findtext("createdAt"), None, body, cat))
    return out


def ats_workday(spec, org, cat, queries=()):
    """spec = tenant.wdN/site  e.g. kroll.wd1/External"""
    host_part, site = spec.split("/", 1)
    tenant, wd = host_part.split(".")
    base = f"https://{tenant}.{wd}.myworkdayjobs.com"
    api = f"{base}/wday/cxs/{tenant}/{site}/jobs"
    seen, out = set(), []
    # Large employers have thousands of postings, so search with the profile's queries instead.
    for q in list(queries)[:8] or [""]:
        r = fetch(api, method="POST", json={"appliedFacets": {}, "limit": 20, "offset": 0, "searchText": q},
                  headers={"Accept": "application/json", "Content-Type": "application/json"})
        r.raise_for_status()
        for j in r.json().get("jobPostings", []):
            path = j.get("externalPath")
            if not path or path in seen:
                continue
            seen.add(path)
            out.append(job(j.get("title"), f"{base}/{site}{path}", org, j.get("locationsText", ""),
                           f"{org} (Workday)", None, None, "", cat))
    return out


ATS_FETCHERS = {
    "greenhouse": ats_greenhouse, "lever": ats_lever, "ashby": ats_ashby, "workable": ats_workable,
    "smartrecruiters": ats_smartrecruiters, "pinpoint": ats_pinpoint, "recruitee": ats_recruitee,
    "bamboohr": ats_bamboohr, "personio": ats_personio, "workday": ats_workday,
}

# Patterns that identify a jobs system from links on a careers page -> (kind, id)
ATS_PATTERNS = [
    ("greenhouse", re.compile(r"(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io/(?:embed/job_board(?:/js)?\?for=)?([A-Za-z0-9_-]+)")),
    ("lever", re.compile(r"jobs\.(?:eu\.)?lever\.co/([A-Za-z0-9_.-]+)")),
    ("ashby", re.compile(r"jobs\.ashbyhq\.com/([A-Za-z0-9_.%-]+)")),
    ("workable", re.compile(r"apply\.workable\.com/([A-Za-z0-9_-]+)")),
    ("smartrecruiters", re.compile(r"(?:jobs|careers)\.smartrecruiters\.com/([A-Za-z0-9_-]+)")),
    ("workday", re.compile(r"([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com/(?:[a-z]{2}-[A-Z]{2}/)?([A-Za-z0-9_-]+)")),
    ("pinpoint", re.compile(r"([a-z0-9-]+)\.pinpointhq\.com")),
    ("recruitee", re.compile(r"([a-z0-9-]+)\.recruitee\.com")),
    ("bamboohr", re.compile(r"([a-z0-9-]+)\.bamboohr\.com")),
    ("personio", re.compile(r"([a-z0-9-]+)\.jobs\.personio\.(?:de|com)")),
]
BAD_IDS = {"www", "api", "embed", "jobs", "careers", "app", "static", "assets", "js", "css", "boards",
           "job_board", "search", "en-US", "en-GB", "login", "home"}


def detect_ats(text):
    found = []
    for kind, pat in ATS_PATTERNS:
        for m in pat.finditer(text):
            if kind == "workday":
                tenant, wd, site = m.groups()
                if site.lower() in ("wday", "en", "login"):
                    continue
                ident = f"{tenant}.{wd}/{site}"
            else:
                ident = m.group(1)
            if ident in BAD_IDS or ident.lower() in BAD_IDS:
                continue
            if (kind, ident) not in found:
                found.append((kind, ident))
    return found


# --------------------------------------------------------------------------- careers page discovery

CAREER_LINK = re.compile(r"career|/jobs?\b|/jobs?/|vacanc|work-with-us|work-for-us|join-us|join-our|"
                         r"opportunit|employment|recruit|work-at|working-at|trabaja|empleo|convocatoria|"
                         r"open-positions|current-openings|internship|fellowship", re.I)
HREF = re.compile(r"<a\b[^>]*?href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", re.I | re.S)
HEADING = re.compile(r"<h[1-6][^>]*>(.*?)</h[1-6]>", re.I | re.S)
# a role noun must appear in the job title ...
JOBISH = re.compile(r"\b(analyst|researcher|fellow|fellowship|associate|assistant|officer|coordinator|"
                    r"manager|director|intern|internship|editor|adviser|advisor|consultant|economist|"
                    r"specialist|scholar|investigador|investigadora|analista|pasante|pasantía|"
                    r"coordinador|coordinadora|asistente|consultor|consultora)s?\b", re.I)
# ... and the link must point at something that looks like a posting, not a menu page
JOBPATH = re.compile(r"job|vacanc|career|position|opening|apply|recruit|fellowship|internship|"
                     r"call-for|convocatoria|empleo|trabaja|/role|hiring|opportunit", re.I)
# hosts of jobs systems that careers pages link out to
JOB_HOSTS = re.compile(r"(^|\.)(jobs|careers?|recruit\w*|apply|hire|talent)\.|myworkdayjobs|workable|greenhouse|"
                       r"lever\.co|ashbyhq|smartrecruiters|pinpointhq|bamboohr|personio|recruitee|teamtailor|"
                       r"icims|jobvite|paylocity|workforcenow\.adp|ultipro|ukg|applytojob|breezy\.hr|hibob|"
                       r"rippling|peopleforce|jobtrain|eploy|tribepad|ciphr|oraclecloud|successfactors|taleo|"
                       r"dayforcehcm|paycom|applicantpro|hireology|jobscore|careers-page|manatal|zohorecruit|"
                       r"freshteam|homerun|join\.com|comeet|candidatemanager|webitrent|networxrecruitment|"
                       r"pageuppeople|cezanneondemand|hrmdirect|recruiterbox|jobylon|softgarden", re.I)
NAV_TITLE = re.compile(r"^(privacy|cookie|terms|newsletter|subscribe|log ?in|sign (in|up)|contact|donate|"
                       r"read more|learn more|more|view|view all|see all|apply|apply now|apply here|careers?|"
                       r"jobs|vacancies|current vacancies|work with us|join us|our people|our team|meet the team|"
                       r"about|home|back)\b", re.I)
GENERIC_TEXT = re.compile(r"^(read more|learn more|more|view|view job|view role|view vacancy|details|"
                          r"find out more|apply|apply now|see more|more info|\s*)$", re.I)


def find_careers_pages(emp):
    if emp.get("careers"):
        return [emp["careers"]]
    domain = emp["domain"]
    home, errors = None, []
    for u in (f"https://www.{domain}", f"https://{domain}"):
        try:
            home = get_page(u)
            break
        except Exception as e:  # noqa: BLE001
            errors.append(str(e)[:160])
    if home is None:
        raise RuntimeError("home page unreachable: " + errors[0])
    cands = []
    for href, text in HREF.findall(home.text):
        u = urljoin(home.url, href.strip())
        if (u.startswith("http") and CAREER_LINK.search(u + " " + clean(text)) and u not in cands
                and not re.search(r"/(news|blog|publications?|articles?|events?|commentary|analysis)/", u)):
            cands.append(u)
    if not cands:  # no careers link on the home page: try the usual addresses
        root = f"{urlparse(home.url).scheme}://{urlparse(home.url).netloc}"
        for path in COMMON_CAREER_PATHS:
            try:
                r = fetch(root + path)
            except requests.RequestException:
                continue
            if r.status_code < 400 and r.url.rstrip("/") != home.url.rstrip("/") and len(r.text) > 2000:
                cands.append(r.url)
                if len(cands) >= 2:
                    break
    # the home page itself sometimes embeds the jobs board
    return [home.url] + cands[:6]


COMMON_CAREER_PATHS = ["/careers", "/jobs", "/vacancies", "/about/careers", "/about-us/careers", "/work-with-us",
                       "/about/jobs", "/about/vacancies", "/join-us", "/en/careers", "/en/jobs", "/opportunities",
                       "/about-us/work-with-us", "/about/work-with-us", "/get-involved/jobs", "/careers-at"]


def link_samples(page_url, text, n=6):
    """A few links from a page, for diagnosing why nothing matched."""
    out = []
    for href, inner in HREF.findall(text):
        u = urljoin(page_url, html.unescape(href.strip()))
        t = clean(inner)[:40]
        if u.startswith("http") and JOBPATH.search(u) and u.rstrip("/") != page_url.rstrip("/"):
            item = f"{t or '-'} -> {u[:90]}"
            if item not in out:
                out.append(item)
        if len(out) >= n:
            break
    return out


def slug_title(url):
    segs = [x for x in urlparse(url).path.split("/") if x]
    if not segs:
        return ""
    seg = re.sub(r"\.(html?|aspx?|php)$", "", segs[-1])
    if re.fullmatch(r"[\d_-]+|[a-f0-9]{8,}", seg) and len(segs) > 1:
        seg = segs[-2]
    seg = re.sub(r"[-_]+", " ", seg)
    seg = re.sub(r"\b\d{3,}\b", "", seg).strip()
    return seg[:1].upper() + seg[1:] if len(seg) > 5 else ""


def link_title(inner, url):
    h = HEADING.search(inner)
    title = clean(h.group(1)) if h else clean(inner)
    if len(title) > 140:  # a whole card: keep its first sentence-like chunk
        title = re.split(r"\s{2,}| \| | – | - (?=[A-Z][a-z]+ \d)|(?<=[a-z])\. ", title)[0][:140]
    if GENERIC_TEXT.match(title) or not JOBISH.search(title):
        st = slug_title(url)
        if st and JOBISH.search(st):
            return st
    return title


def careers_page_links(page_url, text, org, cat):
    """Fallback: job-like links on a careers page."""
    out, seen = [], set()
    host = urlparse(page_url).netloc
    base = host.split(".", 1)[-1] if host.count(".") >= 2 else host
    for href, inner in HREF.findall(text):
        u = urljoin(page_url, html.unescape(href.strip()))
        if not u.startswith("http") or u in seen or u.rstrip("/") == page_url.rstrip("/"):
            continue
        title = link_title(inner, u)
        if not (6 <= len(title) <= 140) or not JOBISH.search(title) or NAV_TITLE.match(title) \
                or re.search(r"privacy policy|cookie policy", title, re.I):
            continue
        uhost = urlparse(u).netloc
        same_site = uhost.endswith(base)
        on_job_host = bool(JOB_HOSTS.search(uhost))
        if not same_site and not on_job_host:
            continue
        if not on_job_host and not JOBPATH.search(urlparse(u).path + "?" + urlparse(u).query):
            continue
        seen.add(u)
        out.append(job(title, u, org, "", f"{org} (careers page)", None, None, "", cat))
        if len(out) >= 60:
            break
    return out


def hub_links(page_url, text):
    """Links from a careers page to a jobs listing elsewhere (another subpage or an external jobs system)."""
    out = []
    host = urlparse(page_url).netloc
    for href, inner in HREF.findall(text):
        u = urljoin(page_url, html.unescape(href.strip()))
        t = clean(inner).lower()
        if not u.startswith("http") or u.rstrip("/") == page_url.rstrip("/") or u in out:
            continue
        uhost = urlparse(u).netloc
        external_jobs = JOB_HOSTS.search(uhost) and uhost != host
        listing = re.search(r"vacanc|open (positions|roles)|current (openings|opportunities)|job openings|"
                            r"see (all )?(our )?(jobs|roles|openings)|view (all )?(jobs|roles|vacancies|openings)|"
                            r"search jobs|browse jobs|opportunities", t)
        if external_jobs or (listing and uhost.endswith(host.split(".", 1)[-1])):
            out.append(u)
    return out[:3]


def scan_employer(emp, cat, cache, queries):
    org = emp["name"]
    tried = []
    hints = [tuple(emp["ats"].split(":", 1))] if emp.get("ats") else []
    cached = cache.get(org)
    if cached and cached.get("ats"):
        hints += [tuple(x) for x in cached["ats"]]
    for kind, ident in dict.fromkeys(hints):
        try:
            fn = ATS_FETCHERS[kind]
            jobs = fn(ident, org, cat, queries) if kind == "workday" else fn(ident, org, cat)
            if jobs or kind != "smartrecruiters":
                return jobs, f"{kind}:{ident}", {"ats": [[kind, ident]], "checked": today_iso()}
        except Exception as e:  # noqa: BLE001
            tried.append(f"{kind}:{ident} failed ({str(e)[:80]})")

    pages = find_careers_pages(emp)
    fallback, detected, visited, hubs, via = [], [], set(), [], set()

    samples = []

    def visit(p, is_home=False):
        if p in visited or len(visited) >= 10:
            return
        visited.add(p)
        try:
            r = get_page(p, render_if_thin=not is_home)
        except Exception:  # noqa: BLE001
            return
        via.add(r.via)
        for kind, ident in detect_ats(r.text + " " + r.url):
            if (kind, ident) not in detected:
                detected.append((kind, ident))
        if not is_home:
            found = careers_page_links(r.url, r.text, org, cat)
            if not found and r.via == "http":  # job list may be built by JavaScript
                try:
                    final, text, _ = RENDER.get(r.url)
                    via.add("browser")
                    found = careers_page_links(final, text, org, cat)
                    for kind, ident in detect_ats(text + " " + final):
                        if (kind, ident) not in detected:
                            detected.append((kind, ident))
                    hubs.extend(h for h in hub_links(final, text) if h not in hubs)
                except Exception:  # noqa: BLE001
                    pass
            if not found and len(samples) < 6:
                samples.extend(link_samples(r.url, r.text, 6 - len(samples)))
            fallback.extend(found)
            hubs.extend(h for h in hub_links(r.url, r.text) if h not in hubs)

    for i, p in enumerate(pages):
        visit(p, is_home=(i == 0 and not emp.get("careers")))
    if not detected and not fallback:
        for h in hubs[:3]:
            visit(h)
    for kind, ident in detected[:3]:
        try:
            fn = ATS_FETCHERS[kind]
            jobs = fn(ident, org, cat, queries) if kind == "workday" else fn(ident, org, cat)
            return jobs, f"{kind}:{ident} (detected)", {"ats": [[kind, ident]], "checked": today_iso()}
        except Exception as e:  # noqa: BLE001
            tried.append(f"{kind}:{ident} failed ({str(e)[:80]})")
    uniq = list({j["url"]: j for j in fallback}.values())
    note = "careers page links" + (" (browser)" if "browser" in via else "") + (f"; {'; '.join(tried)}" if tried else "")
    if not uniq:
        note += f"; nothing job-like on {len(visited)} page(s): " + ", ".join(sorted(visited))[:200]
        if samples:
            note += " | sample links: " + " ; ".join(samples)[:500]
    return uniq, note, {"ats": [], "checked": today_iso(), "pages": sorted(visited)[:6]}


# --------------------------------------------------------------------------- feeds and APIs

def parse_feed(content, name, cat):
    root = ET.fromstring(content)
    out = []
    ns = {"a": "http://www.w3.org/2005/Atom"}
    for it in root.iter("item"):
        title = it.findtext("title") or ""
        desc = it.findtext("description") or ""
        org, loc, deadline = "", "", None
        text = clean(desc)
        # job-board feeds put "Organization: X  Closing date: Y  Location: Z" style text in the description
        stop = r"(?=\s+(?:Closing date|Posting date|Country|Countries|City|Location|Salary|Source|Recruiter|Employer|Organi[sz]ation)\s*:|\.\s|$)"
        m = re.search(r"(?:Recruiter|Employer|Organi[sz]ation|Source)\s*:\s*([^<\n|]+?)" + stop, text)
        if m:
            org = m.group(1).strip()[:100]
        m = re.search(r"(?:Location|Country|Countries|City)\s*:\s*([^<\n|]+?)" + stop, text)
        if m:
            loc = m.group(1).strip()[:80]
        m = re.search(r"Closing date\s*:\s*(\d{1,2} [A-Za-z]{3,9} \d{4})", text)
        if m:
            deadline = m.group(1)
        if not org and ":" in title and name.startswith(("Guardian", "Economist", "Politico", "Foreign", "New St")):
            head, tail = title.split(":", 1)
            org, title = head.strip(), tail.strip()
        link = (it.findtext("link") or "").strip()
        out.append(job(title, link, org or name, loc, name, it.findtext("pubDate"), deadline, desc, cat))
    for e in root.findall("a:entry", ns):
        link_el = e.find("a:link", ns)
        out.append(job(e.findtext("a:title", "", ns), link_el.get("href") if link_el is not None else "",
                       name, "", name, e.findtext("a:updated", "", ns), None,
                       e.findtext("a:summary", "", ns) or e.findtext("a:content", "", ns), cat))
    return out


def listing_links(page_url, text, pattern, name, cat):
    """Job links on a job board's search-results page (used when it has no working RSS feed)."""
    out, seen = [], set()
    rx = re.compile(pattern)
    for m in HREF.finditer(text):
        href, inner = m.group(1), m.group(2)
        u = urljoin(page_url, html.unescape(href.strip()))
        if u in seen or not rx.search(u):
            continue
        title = link_title(inner, u)
        if len(title) < 6 or GENERIC_TEXT.match(title):
            continue
        seen.add(u)
        tail = text[m.end(): m.end() + 2500]
        def meta(key):
            mm = re.search(r'(?:class="[^"]*' + key + r'[^"]*"[^>]*>)\s*(?:<[^>]+>\s*)*([^<]{2,120})', tail, re.I)
            return clean(mm.group(1)) if mm else ""
        org = meta("recruiter") or meta("employer") or meta("company") or meta("organi")
        loc = meta("location")
        out.append(job(title, u, org, loc, name, None, None, "", cat))
    return out


def scan_feed(feed, queries):
    qs = [None] if feed.get("once") else list(queries)
    out, errors, how = [], [], set()
    for q in qs:
        sub = []
        if feed.get("url"):
            u = feed["url"].replace("{q}", quote_plus(q or ""))
            try:
                r = fetch(u, headers={"Accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5"})
                body = r.content.lstrip(b"\xef\xbb\xbf").lstrip()  # some feeds start with a byte-order mark
                if r.status_code >= 400 or not body.startswith((b"<?xml", b"<rss", b"<feed")):
                    raise RuntimeError("RSS: " + diag(r))
                sub = parse_feed(body, feed["name"], feed.get("category"))
                how.add("rss")
            except Exception as e:  # noqa: BLE001
                errors.append(str(e)[:220])
        if not sub and feed.get("html"):
            if q is not None and q not in queries[: feed.get("html_queries", 8)]:
                continue
            u = feed["html"].replace("{q}", quote_plus(q or ""))
            try:
                p = get_page(u)
                sub = listing_links(p.url, p.text, feed["link"], feed["name"], feed.get("category"))
                if not sub and p.via == "http":  # results may be filled in by JavaScript
                    try:
                        final, text, _ = RENDER.get(u)
                        p = Page(final, text, 200, "browser")
                        sub = listing_links(p.url, p.text, feed["link"], feed["name"], feed.get("category"))
                    except Exception:  # noqa: BLE001
                        pass
                how.add("listing page" + (" (browser)" if p.via == "browser" else ""))
                if not sub:
                    host = urlparse(p.url).netloc
                    hrefs = list(dict.fromkeys(urljoin(p.url, h) for h, _ in HREF.findall(p.text)
                                               if host in urljoin(p.url, h)))
                    deep = [h for h in hrefs if urlparse(h).path.count("/") >= 2][:8]
                    errors.append(f"listing page ({p.via}, {len(p.text)} chars, {len(hrefs)} links) had none matching "
                                  f"{feed['link']}; sample: {' ; '.join(x[:90] for x in deep)}")
            except Exception as e:  # noqa: BLE001
                errors.append("listing: " + str(e)[:220])
        out += sub
    if not out:
        raise RuntimeError(" | ".join(dict.fromkeys(errors))[:400] or "no results")
    return out, " + ".join(sorted(how))


def scan_reliefweb(queries):
    appname = os.environ.get("RELIEFWEB_APPNAME")
    if not appname:
        return None  # ReliefWeb's API needs an approved appname; the RSS feed in config.yaml works without one
    q = " OR ".join(f'"{x}"' for x in queries)
    payload = {
        "query": {"value": q, "operator": "OR"},
        "fields": {"include": ["title", "url_alias", "url", "source.name", "country.name", "city.name",
                               "date.created", "date.closing", "body", "how_to_apply"]},
        "sort": ["date.created:desc"], "limit": 200,
    }
    last = None
    for ver in ("v2", "v1"):
        try:
            r = fetch(f"https://api.reliefweb.int/{ver}/jobs?appname={appname}", method="POST", json=payload)
            r.raise_for_status()
            out = []
            for d in r.json().get("data", []):
                f = d.get("fields", {})
                loc = ", ".join([c.get("name") for c in f.get("city", []) if c.get("name")] +
                                [c.get("name") for c in f.get("country", []) if c.get("name")])
                url = f.get("url_alias") or f.get("url")
                out.append(job(f.get("title"), url, ", ".join(s["name"] for s in f.get("source", [])),
                               loc or "Various", "ReliefWeb", (f.get("date") or {}).get("created"),
                               (f.get("date") or {}).get("closing"), f.get("body", ""), "intl"))
            return out
        except Exception as e:  # noqa: BLE001
            last = e
    raise RuntimeError(f"ReliefWeb refused ({str(last)[:90]}). Request an appname at apidoc.reliefweb.int "
                       "and save it as the RELIEFWEB_APPNAME secret.")


def scan_adzuna(queries, countries):
    aid, key = os.environ.get("ADZUNA_APP_ID"), os.environ.get("ADZUNA_APP_KEY")
    if not (aid and key):
        return None
    out = []
    for c in countries:
        for q in queries:
            r = fetch(f"https://api.adzuna.com/v1/api/jobs/{c}/search/1", params={
                "app_id": aid, "app_key": key, "what_phrase": q, "results_per_page": 50, "max_days_old": 30,
                "content-type": "application/json"})
            r.raise_for_status()
            for j in r.json().get("results", []):
                out.append(job(j.get("title"), j.get("redirect_url"), (j.get("company") or {}).get("display_name", ""),
                               (j.get("location") or {}).get("display_name", ""), "Adzuna", j.get("created"),
                               None, j.get("description", ""), None))
    return out


def scan_reed(queries):
    key = os.environ.get("REED_API_KEY")
    if not key:
        return None
    out = []
    for q in queries:
        r = fetch("https://www.reed.co.uk/api/1.0/search", params={"keywords": q, "resultsToTake": 100},
                  auth=(key, ""))
        r.raise_for_status()
        for j in r.json().get("results", []):
            out.append(job(j.get("jobTitle"), j.get("jobUrl"), j.get("employerName", ""), j.get("locationName", ""),
                           "Reed", j.get("date"), j.get("expirationDate"), j.get("jobDescription", ""), None))
    return out


# --------------------------------------------------------------------------- scoring

def phrase_re(phrases):
    return [(p, re.compile(r"(?<![a-z0-9])" + re.escape(p.lower()) + r"(?![a-z0-9])")) for p in phrases]


class Scorer:
    def __init__(self, profile):
        self.title = [(int(w), phrase_re(ps)) for w, ps in profile["title"].items()]
        self.body = [(int(w), phrase_re(ps)) for w, ps in profile["body"].items()]
        self.senior = [(int(w), phrase_re(ps)) for w, ps in profile["seniority"].items()]
        self.exclude = phrase_re(profile.get("exclude_title", []))
        self.body_penalty = [(int(w), phrase_re(ps)) for w, ps in profile.get("body_penalty", {}).items()]
        self.title_cap = int(profile.get("title_cap", 20))
        self.location = [(int(w), [p.lower() for p in ps]) for w, ps in profile.get("location", {}).items()]

    def score(self, j, employer_cat):
        t = j["title"].lower()
        if any(rx.search(t) for _, rx in self.exclude):
            return None, []
        pts, tags = 0, []
        # title: best weight per phrase, each phrase counts once
        for w, group in sorted(self.title, key=lambda x: -x[0]):
            for p, rx in group:
                if rx.search(t) and not any(p in x for x in tags):
                    pts += w
                    tags.append(p)
        title_pts = pts
        pts = min(pts, self.title_cap)  # stop keyword-stuffed senior titles from dominating
        b = (j.get("body") or "").lower()
        body_pts = 0
        for w, group in self.body:
            for p, rx in group:
                if rx.search(b):
                    body_pts += w
                    if w >= 3 and p not in tags:
                        tags.append(p)
        pts += min(body_pts, 12)
        for w, group in self.body_penalty:
            if any(rx.search(b) for _, rx in group):
                pts += w
        for w, group in self.senior:
            if any(rx.search(t) for _, rx in group):
                pts += w
        loc = (j.get("location") or "").lower()
        for w, ps in self.location:
            if any(p in loc for p in ps):
                pts += w
                break
        if employer_cat:  # posting from a hand-picked employer
            pts += 4 if title_pts else 0
        elif title_pts == 0:
            return None, []  # an aggregator hit needs a relevant title
        return pts, tags[:6]


def categorise(j, employer_cat):
    if employer_cat:
        return employer_cat
    t = (j["title"] + " " + j.get("org", "")).lower()
    if re.search(r"conflict|peace|terroris|extremis|violence|armed|insurgen|organi[sz]ed crime|stabili[sz]ation|mediation", t):
        return "conflict"
    if re.search(r"political risk|geopolit|intelligence|country risk|security analyst|risk analyst|due diligence", t):
        return "risk"
    if re.search(r"think tank|institute|research|fellow|centre for|center for|foundation|university", t):
        return "thinktank"
    if re.search(r"\bun\b|united nations|unicef|undp|unhcr|world bank|ngo|humanitarian|international organi", t):
        return "intl"
    if re.search(r"policy|government|public affairs|parliament|minist|civil service|foreign", t):
        return "policy"
    return j.get("category") or "other"


# --------------------------------------------------------------------------- main

_TODAY = None


def today_iso():
    return _TODAY


def norm_key(j):
    return re.sub(r"[^a-z0-9]", "", (j["title"] + "|" + j["org"]).lower())


def main():
    global _TODAY
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=os.path.join(HERE, "config.yaml"))
    ap.add_argument("--out", default=os.path.join(HERE, "..", "data"))
    ap.add_argument("--only", help="scan only sources whose name contains this text (for testing)")
    args = ap.parse_args()

    cfg = yaml.safe_load(open(args.config, encoding="utf-8"))
    try:
        from zoneinfo import ZoneInfo
        now = datetime.now(ZoneInfo(cfg.get("timezone", "Europe/London")))
    except Exception:  # noqa: BLE001
        now = datetime.now(timezone.utc)
    _TODAY = now.date().isoformat()
    os.makedirs(args.out, exist_ok=True)
    jobs_path = os.path.join(args.out, "jobs.json")
    cache_path = os.path.join(args.out, "discovered.json")
    def read_json(path, default):
        if not os.path.exists(path):
            return default
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)

    prev = read_json(jobs_path, {"jobs": []})
    cache = read_json(cache_path, {})
    queries = cfg["queries"]
    scorer = Scorer(cfg["profile"])

    tasks = []  # (name, kind, employer_cat, callable)
    for f in cfg.get("feeds", []):
        tasks.append((f["name"], "feed", None, lambda f=f: scan_feed(f, queries)))
    apis = cfg.get("apis", {})
    if apis.get("reliefweb"):
        tasks.append(("ReliefWeb API", "api", None, lambda: (scan_reliefweb(queries), "api")))
    if apis.get("adzuna"):
        tasks.append(("Adzuna", "api", None, lambda: (scan_adzuna(queries, apis.get("adzuna_countries", ["gb"])), "api")))
    if apis.get("reed"):
        tasks.append(("Reed", "api", None, lambda: (scan_reed(queries), "api")))
    for cat, emps in cfg.get("employers", {}).items():
        for e in emps:
            def run(e=e, cat=cat):
                jobs, how, info = scan_employer(e, cat, cache, queries)
                cache[e["name"]] = info
                return jobs, how
            tasks.append((e["name"], "employer", cat, run))
    if args.only:
        tasks = [t for t in tasks if args.only.lower() in t[0].lower()]

    sources, collected = [], []

    def execute(t):
        name, kind, ecat, fn = t
        started = time.time()
        try:
            res, how = fn()
            if res is None:
                return name, kind, ecat, None, {"status": "skipped", "note": "no API key configured (optional)"}
            return name, kind, ecat, res, {"status": "ok", "note": how, "found": len(res),
                                            "secs": round(time.time() - started, 1)}
        except Exception as e:  # noqa: BLE001
            return name, kind, ecat, None, {"status": "error", "note": str(e)[:200]}

    with cf.ThreadPoolExecutor(max_workers=12) as ex:
        for name, kind, ecat, res, info in ex.map(execute, tasks):
            info.update({"name": name, "kind": kind})
            kept = 0
            for j in res or []:
                j["source_name"] = name
                if not j["title"] or not j["url"] or not j["url"].startswith("http"):
                    continue
                s, tags = scorer.score(j, ecat)
                if s is None or s < cfg.get("min_score", 4):
                    continue
                j.update(score=s, tags=tags, category=categorise(j, ecat))
                collected.append(j)
                kept += 1
            info["kept"] = kept
            sources.append(info)
            log(f"[{info['status']:7}] {name:45} found={info.get('found', '-'):>4} kept={kept:>3}  {info.get('note', '')}")

    # carry over jobs from sources that failed today, for a few days
    failed = {s["name"] for s in sources if s["status"] == "error"}
    cutoff = (now.date() - timedelta(days=cfg.get("keep_days_if_source_fails", 7))).isoformat()
    prev_by_id = {j["id"]: j for j in prev.get("jobs", [])}
    for j in prev.get("jobs", []):
        src_name = j.get("source_name")
        if src_name in failed and j.get("last_seen", "") >= cutoff:
            j = dict(j, stale=True)
            collected.append(j)

    # de-duplicate, preferring the highest score / direct employer source
    best, by_url = {}, {}
    for j in sorted(collected, key=lambda j: -j["score"]):
        if j["url"] in by_url and by_url[j["url"]] != norm_key(j):
            continue  # same posting listed under two names (e.g. sister companies)
        by_url.setdefault(j["url"], norm_key(j))
        k = norm_key(j)
        if k not in best or (j["score"], j["source"].endswith(")")) > (best[k]["score"], best[k]["source"].endswith(")")):
            best[k] = j
    out = []
    for j in best.values():
        if j.get("deadline") and j["deadline"] < _TODAY:
            continue
        jid = j.get("id") or hashlib.sha1((j["url"] + "|" + j["title"]).encode()).hexdigest()[:12]
        old = prev_by_id.get(jid, {})
        j["id"] = jid
        j["first_seen"] = old.get("first_seen") or _TODAY
        if not j.get("stale"):
            j["last_seen"] = _TODAY
        j["snippet"] = clean(j.pop("body", "") or j.get("snippet", ""), 320)
        out.append(j)
    out.sort(key=lambda j: (-j["score"], j["title"]))

    meta = {
        "updated": now.isoformat(timespec="minutes"),
        "timezone": cfg.get("timezone", "Europe/London"),
        "count": len(out),
        "new_today": sum(1 for j in out if j["first_seen"] == _TODAY),
        "categories": cfg["categories"],
        "manual_boards": cfg.get("manual_boards", []),
    }
    json.dump({**meta, "jobs": out}, open(jobs_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"updated": meta["updated"], "sources": sorted(sources, key=lambda s: (s["status"] != "error", s["name"]))},
              open(os.path.join(args.out, "sources.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(cache, open(cache_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
    ok = sum(1 for s in sources if s["status"] == "ok")
    log(f"pages rendered in the browser: {RENDER.count}")
    log(f"\n{len(out)} jobs kept ({meta['new_today']} new) from {ok}/{len(sources)} working sources")


if __name__ == "__main__":
    main()
