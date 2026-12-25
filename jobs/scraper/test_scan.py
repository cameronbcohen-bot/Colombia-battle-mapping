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


class NoRender:
    count = 0

    def get(self, url, timeout=0):
        raise RuntimeError("renderer unavailable")


class ScanTest(unittest.TestCase):
    def setUp(self):
        p = mock.patch.object(scan, "RENDER", NoRender())
        p.start()
        self.addCleanup(p.stop)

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

    def test_careers_card_links_and_policy_titles(self):
        page = """<a class="card" href="/vacancies/policy-analyst-on-energy-security/"><span>Read more</span></a>
        <a href="/vacancies/events-and-communications-officer/"><h3>Events and Communications Officer</h3>
        <p>Deadline 12 January 2027 Brussels, full time ...</p></a>
        <a href="/privacy-policy">Privacy policy</a><a href="/news/analyst-says">Analyst says Europe must act</a>
        <a href="https://acme.bamboohr.com/careers/12">Research Assistant, Latin America</a>
        <a href="https://other-site.org/vacancies/officer">Officer at another site</a>"""
        got = {j["title"]: j["url"] for j in scan.careers_page_links("https://www.epc.eu/vacancies/", page, "EPC", "thinktank")}
        self.assertIn("Policy analyst on energy security", got)          # "Read more" card -> title from URL
        self.assertIn("Events and Communications Officer", got)          # heading inside a card
        self.assertIn("Research Assistant, Latin America", got)          # external jobs system
        self.assertEqual(len(got), 3)

    def test_listing_page(self):
        page = """<li class="lister__item"><h3 class="lister__header"><a href="/job/1234/conflict-analyst/">
        <span>Conflict Analyst</span></a></h3><ul><li class="lister__meta-item lister__meta-item--location">London</li>
        <li class="lister__meta-item lister__meta-item--recruiter">Saferworld</li></ul></li>
        <a href="/jobs/?page=2">Next</a>"""
        got = scan.listing_links("https://jobs.theguardian.com/jobs/?keywords=x", page,
                                 r"jobs\.theguardian\.com/job/\d+", "Guardian Jobs", "policy")
        self.assertEqual(len(got), 1)
        self.assertEqual((got[0]["title"], got[0]["org"], got[0]["location"]), ("Conflict Analyst", "Saferworld", "London"))

    def test_feed_falls_back_to_listing(self):
        def f(url, method="GET", **kw):
            if "jobsrss" in url:
                return Resp("<html>blocked</html>")
            return Resp('<a href="https://jobs.theguardian.com/job/9/x/">Research Assistant</a>', url=url)
        feed = {"name": "Guardian Jobs", "url": "https://jobs.theguardian.com/jobsrss/?keywords={q}",
                "html": "https://jobs.theguardian.com/jobs/?keywords={q}", "link": r"theguardian\.com/job/\d+"}
        with mock.patch.object(scan, "fetch", f):
            jobs, how = scan.scan_feed(feed, ["conflict"])
        self.assertEqual(jobs[0]["title"], "Research Assistant")
        self.assertEqual(how, "listing page")

    def test_feed_with_byte_order_mark(self):
        rss = "\ufeff<?xml version='1.0'?><rss><channel><item><title>Policy Analyst</title>" \
              "<link>https://www.w4mpjobs.org/JobDetails.aspx?jobid=1</link></item></channel></rss>"
        with mock.patch.object(scan, "fetch", lambda url, method="GET", **kw: Resp(rss)):
            jobs, how = scan.scan_feed({"name": "W4MP Jobs", "url": "https://www.w4mpjobs.org/rss.aspx", "once": True}, ["x"])
        self.assertEqual((jobs[0]["title"], how), ("Policy Analyst", "rss"))

    def test_reliefweb_style_description(self):
        rss = """<?xml version='1.0'?><rss><channel><item><title>Conflict Analyst</title>
        <link>https://reliefweb.int/job/1</link><description>&lt;p&gt;Organization: Oxfam Closing date: 3 Jan 2027
        Country: Colombia. We are looking for...&lt;/p&gt;</description></item></channel></rss>"""
        j = scan.parse_feed(rss.encode(), "ReliefWeb", "intl")[0]
        self.assertEqual((j["org"], j["location"], j["deadline"]), ("Oxfam", "Colombia", "2027-01-03"))

    def test_detect_ats(self):
        found = scan.detect_ats('x https://kroll.wd1.myworkdayjobs.com/en-US/External/job/1 '
                                'https://jobs.lever.co/acme/123 https://apply.workable.com/sibylline/')
        self.assertIn(("workday", "kroll.wd1/External"), found)
        self.assertIn(("lever", "acme"), found)
        self.assertIn(("workable", "sibylline"), found)


@unittest.skipUnless(os.environ.get("TEST_BROWSER"), "set TEST_BROWSER=1 to test the headless browser")
class BrowserTest(unittest.TestCase):
    def test_javascript_job_list(self):
        import http.server, threading
        d = tempfile.mkdtemp()
        open(os.path.join(d, "careers.html"), "w").write("""<html><body><div id=x></div><script>
          document.getElementById('x').innerHTML = '<a href="/careers/jobs/research-analyst-americas">Research Analyst, Americas</a>';
        </script></body></html>""")
        h = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=d, **k)
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{srv.server_address[1]}/careers.html"
        with mock.patch.dict(os.environ, {"NO_PROXY": "127.0.0.1"}):
            page = scan.get_page(url, render_if_thin=True)
        self.assertEqual(page.via, "browser")
        jobs = scan.careers_page_links(page.url, page.text, "Org", "thinktank")
        self.assertEqual([j["title"] for j in jobs], ["Research Analyst, Americas"])
        srv.shutdown()


if __name__ == "__main__":
    unittest.main()
