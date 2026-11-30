# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source | What it gives | Access | Terms |
| ------ | ------------- | ------ | ----- |
| CheapShark API | Deals, store prices, all-time lows | Public, no key, descriptive User-Agent required | Deal links go through CheapShark's redirect, per its terms |
| IsThereAnyDeal API | Regional prices and history (optional) | Free key | Attribution required |
| Steam store data | System requirements and game metadata | Public, unofficial endpoints, cached | Valve's terms; cached and rate limited |
| ZbudujKompa catalogue | CPU and GPU tiers, parts and prices | Own data | Own project |

Refresh: every six hours.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
