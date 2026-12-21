"""Offline tests: python -m unittest test_scan  (no network needed)."""
import json, os, tempfile, unittest
from unittest import mock

import scan


class Resp:
    def __init__(self, body, status=200, url="https://x"):
        self.status_code, self.url = status, url
        self.content = body.encode() if isinstance(body, str) else json.dumps(body).encode()
        self.text = self.content.decode()

    def json(self):
        return json.loads(self.text)

    def raise_for_status(self):
        if self.status_code >= 400:
            raise scan.requests.HTTPError(str(self.status_code))


GH = {"jobs": [
    {"title": "Political Risk Analyst, Latin America", "absolute_url": "https://boards.greenhouse.io/eurasiagroup/jobs/1",
     "location": {"name": "London"}, "updated_at": "2026-12-10T10:00:00Z", "content": "&lt;p&gt;Spanish required. Colombia coverage.&lt;/p&gt;"},
    {"title": "Senior Software Engineer", "absolute_url": "https://boards.greenhouse.io/eurasiagroup/jobs/2",
     "location": {"name": "New York"}, "content": ""},
    {"title": "Managing Director, Europe", "absolute_url": "https://boards.greenhouse.io/eurasiagroup/jobs/3",
     "location": {"name": "London"}, "content": "geopolitical"},
]}
RSS = """<?xml version="1.0"?><rss><channel>
<item><title>Chatham House: Research Assistant, Americas Programme</title><link>https://jobs.theguardian.com/job/123</link>
<description>Location: London Salary: £30,000 Think tank role on Latin America</description><pubDate>Mon, 14 Dec 2026 09:00:00 GMT</pubDate></item>
<item><title>Some Charity: Fundraising Manager</title><link>https://jobs.theguardian.com/job/124</link><description>Location: Leeds</description></item>
</channel></rss>"""
HOME = '<a href="/careers">Careers</a><a href="/news">News</a>'
CAREERS = '''<a href="https://www.chathamhouse.org/vacancies/research-fellow-latin-america">Research Fellow, Latin America</a>
<a href="/privacy">Privacy policy</a><a href="/latin-america-advisor">Latin America Advisor</a><a href="/vacancies/finance-officer">Finance Officer</a>'''
CAREERS_ATS = '<iframe src="https://boards.greenhouse.io/embed/job_board?for=testorg"></iframe>'


def fake_fetch(url, method="GET", **kw):
    if "boards-api.greenhouse.io/v1/boards/eurasiagroup" in url or "boards/testorg" in url:
        return Resp(GH)
    if "jobsrss" in url:
        return Resp(RSS)
    if url in ("https://www.chathamhouse.org",):
        return Resp(HOME, url="https://www.chathamhouse.org/")
    if url == "https://www.chathamhouse.org/careers":
        return Resp(CAREERS, url=url)
    if url == "https://www.atsorg.org":
        return Resp(HOME, url="https://www.atsorg.org/")
    if url == "https://www.atsorg.org/careers":
        return Resp(CAREERS_ATS, url=url)
    return Resp("not found", 404, url)


CFG = """
timezone: Europe/London
min_score: 4
profile:
  title: {10: [political risk, latin america, americas], 7: [research assistant, research fellow], 4: [analyst, officer]}
  body: {3: [spanish, colombia, think tank, latin america], 1: [research]}
  seniority: {3: [assistant], -4: [senior], -8: [managing, director]}
  exclude_title: [software, finance officer]
  location: {2: [london]}
categories: {risk: Risk, thinktank: Think tanks, policy: Policy, intl: Intl, other: Other}
queries: [political risk]
feeds:
  - {name: Guardian Jobs, url: "https://jobs.theguardian.com/jobsrss/?keywords={q}", category: policy}
apis: {reliefweb: false}
employers:
  risk:
    - {name: Eurasia Group, domain: eurasiagroup.net, ats: "greenhouse:eurasiagroup"}
    - {name: ATS Org, domain: atsorg.org}
  thinktank:
    - {name: Chatham House, domain: chathamhouse.org}
manual_boards: [{name: LinkedIn, url: "https://www.linkedin.com/jobs/search/?keywords={q}"}]
"""


class ScanTest(unittest.TestCase):
    def run_scan(self, out):
        cfgp = os.path.join(out, "c.yaml")
        open(cfgp, "w").write(CFG)
        with mock.patch.object(scan, "fetch", fake_fetch), \
             mock.patch("sys.argv", ["scan", "--config", cfgp, "--out", out]):
            scan.main()
        return json.load(open(os.path.join(out, "jobs.json"))), json.load(open(os.path.join(out, "sources.json")))

    def test_end_to_end(self):
        with tempfile.TemporaryDirectory() as d:
            data, src = self.run_scan(d)
            titles = {j["title"]: j for j in data["jobs"]}
            self.assertIn("Political Risk Analyst, Latin America", titles)
            self.assertNotIn("Senior Software Engineer", titles)        # excluded
            self.assertNotIn("Managing Director, Europe", titles)       # too senior
            self.assertNotIn("Fundraising Manager", titles)             # irrelevant aggregator hit
            self.assertIn("Research Assistant, Americas Programme", titles)
            ra = titles["Research Assistant, Americas Programme"]
            self.assertEqual(ra["org"], "Chatham House")
            self.assertEqual(ra["location"], "London")
            self.assertEqual(ra["url"], "https://jobs.theguardian.com/job/123")
            self.assertIn("Research Fellow, Latin America", titles)     # careers-page fallback
            self.assertNotIn("Finance Officer", titles)
            self.assertNotIn("Latin America Advisor", titles)          # menu link, not a posting
            pra = titles["Political Risk Analyst, Latin America"]
            self.assertEqual(pra["category"], "risk")
            self.assertTrue(pra["apply_url"].startswith("https://boards.greenhouse.io"))
            self.assertIn("colombia", pra["tags"])
            # ATS detected from an embedded Greenhouse board on the careers page
            ats = next(s for s in src["sources"] if s["name"] == "ATS Org")
            self.assertIn("greenhouse:testorg", ats["note"])
            self.assertEqual(data["new_today"], data["count"])
            self.assertEqual(data["jobs"][0]["title"], "Political Risk Analyst, Latin America")

            # second run: first_seen kept; a failing source keeps yesterday's jobs (marked stale)
            for j in data["jobs"]:
                j["first_seen"] = "2026-01-01"
            json.dump(data, open(os.path.join(d, "jobs.json"), "w"))
            def broken(url, method="GET", **kw):
                if "jobsrss" in url:
                    raise scan.requests.ConnectionError("down")
                return fake_fetch(url, method, **kw)
            with mock.patch.object(scan, "fetch", broken), \
                 mock.patch("sys.argv", ["scan", "--config", os.path.join(d, "c.yaml"), "--out", d]):
                scan.main()
            data2 = json.load(open(os.path.join(d, "jobs.json")))
            t2 = {j["title"]: j for j in data2["jobs"]}
            self.assertEqual(t2["Political Risk Analyst, Latin America"]["first_seen"], "2026-01-01")
            self.assertTrue(t2["Research Assistant, Americas Programme"].get("stale"))
            self.assertEqual(data2["new_today"], 0)

    def test_detect_ats(self):
        found = scan.detect_ats('x https://kroll.wd1.myworkdayjobs.com/en-US/External/job/1 '
                                'https://jobs.lever.co/acme/123 https://apply.workable.com/sibylline/')
        self.assertIn(("workday", "kroll.wd1/External"), found)
        self.assertIn(("lever", "acme"), found)
        self.assertIn(("workable", "sibylline"), found)


if __name__ == "__main__":
    unittest.main()
