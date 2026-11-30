# Architecture

Scheduled jobs fetch deals and requirements, normalise CPU and GPU names to ZbudujKompa's tiers and write snapshots into `data/`. Next.js exports a static site; the build check runs in the browser.

## Stack

- **Framework:** Next.js 16 (static export), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages
