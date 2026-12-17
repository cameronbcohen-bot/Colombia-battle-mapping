# Job Radar

A daily-refreshed list of political risk, think tank, policy and international affairs jobs,
each with a direct **Apply** link.

**Site:** https://cameronbcohen-bot.github.io/Colombia-battle-mapping/jobs/

## How it works

- `.github/workflows/daily-job-scan.yml` runs every day at **09:00 London time** (GMT and BST are both handled).
  It runs `scraper/scan.py`, which writes `data/jobs.json` and `data/sources.json`, and commits them.
  GitHub Pages then serves the updated page. An open browser tab re-checks for new listings every 30 minutes.
- **Refresh now:** Actions tab → *Daily job scan* → *Run workflow*.
- Scheduled runs only fire from the repository's **default branch**, so this folder and the workflow must be on that branch.

### Sources

| Kind | What is scanned |
|---|---|
| Employer careers pages | ~85 political risk firms, think tanks and NGOs (Control Risks, Eurasia Group, S-RM, Chatham House, IISS, RUSI, Crisis Group, Inter-American Dialogue, InSight Crime, CSIS, Brookings, LSE's own vacancies, …). The scanner detects the jobs system each one uses (Greenhouse, Lever, Workable, Ashby, SmartRecruiters, Pinpoint, Recruitee, BambooHR, Personio, Workday) and reads it directly. Otherwise it reads job-like links on the careers page. What it found is cached in `data/discovered.json`. |
| Job-board feeds | Guardian Jobs, Economist Jobs, Politico Jobs, Foreign Policy Jobs, New Statesman Jobs, jobs.ac.uk, UNjobs, W4MP. |
| Job APIs | ReliefWeb (UN and NGO jobs). Optional: Adzuna and Reed (add free API keys as repository secrets `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `REED_API_KEY`). |
| One-click searches | LSE CareerHub (needs your LSE login), LinkedIn, Indeed, Glassdoor, Civil Service Jobs, EPSO, UN Careers, Impactpool, Devex and more. These can't be scanned automatically. |

The *Sources scanned on the last run* panel at the bottom of the page shows which sources worked.
If a source fails on a given day, its listings from earlier scans stay up for 7 days, marked *Earlier scan*.

## Tuning the results

Everything is in `scraper/config.yaml`:

- **profile:** points for phrases in the title and description, early-career boosts, seniority penalties,
  titles to exclude, and location preferences. Jobs below `min_score` are dropped.
  On the site, ≥22 points is a *Strong fit* and ≥12 is a *Good fit*.
- **queries:** the searches sent to job boards.
- **employers:** add one with `- {name: Org, domain: org.com}`. If its careers page isn't linked from the home page,
  add `careers: https://…`.
- **manual_boards:** the one-click search links.

Save, Applied and Hide are stored in your browser only.

## Run locally

```bash
pip install -r scraper/requirements.txt
python scraper/scan.py               # full scan, writes data/
python scraper/scan.py --only "Chatham"   # one source, for testing
cd scraper && python -m unittest test_scan   # offline tests
python -m http.server -d . 8000      # then open http://localhost:8000
```
