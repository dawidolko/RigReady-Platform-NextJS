# RigReady

> 🎮 **Game deals that your PC can actually run**

RigReady joins two questions every PC player asks before buying a game: is this a good price, and will it run on my computer. It tracks deals and all-time lows across stores, reads each game's minimum and recommended requirements, and compares them with your build, either typed in or imported from ZbudujKompa. When a game will not run well, it names the one part to upgrade first.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![Next.js 16](https://img.shields.io/badge/Next.js_16-2f3b52) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [rigready.dawidolko.pl](https://rigready.dawidolko.pl).

---

## 🎯 Planned Features

- **Deals that fit**: current discounts filtered to games your build meets the recommended requirements for
- **All-time lows**: the price history of a game across stores, with a "buy now or wait" hint
- **Will it run**: CPU, GPU, RAM and storage checked against minimum and recommended specs, part by part
- **Upgrade path**: the cheapest single part that moves a game from "no" to "yes", using ZbudujKompa's catalogue
- **Wishlist alerts**: a saved list in the browser that highlights a game when it drops under your price

## 🌍 Poland First, Then Everywhere

Store prices are shown in the currency of the chosen region, with PLN, EUR, USD and GBP from the start. The requirement check is the same everywhere.

## 📡 Data Sources

| Source | What it gives | Access | Terms |
| ------ | ------------- | ------ | ----- |
| CheapShark API | Deals, store prices, all-time lows | Public, no key, descriptive User-Agent required | Deal links go through CheapShark's redirect, per its terms |
| IsThereAnyDeal API | Regional prices and history (optional) | Free key | Attribution required |
| Steam store data | System requirements and game metadata | Public, unofficial endpoints, cached | Valve's terms; cached and rate limited |
| ZbudujKompa catalogue | CPU and GPU tiers, parts and prices | Own data | Own project |

Data refresh: **every six hours**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

The jobs read these keys from the environment (GitHub Actions secrets). Their names are in `.env.example`; no value is ever committed.

- `ITAD_API_KEY`

## 🏗️ Architecture

Scheduled jobs fetch deals and requirements, normalise CPU and GPU names to ZbudujKompa's tiers and write snapshots into `data/`. Next.js exports a static site; the build check runs in the browser.

## 🛠️ Technology Stack

| Area | Choice |
| ---- | ------ |
| Framework | Next.js 16 (static export), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data jobs | Node 24 scripts, scheduled GitHub Actions |
| Hosting | GitHub Pages |

## 🎨 Design

Liquid glass in a gaming key: neon edges, game covers on glass cards that tilt in 3D, and a green, amber or red verdict on every card.

## 📁 Project Structure

```
RigReady-Platform-NextJS/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  rigready.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [rigready.dawidolko.pl](https://rigready.dawidolko.pl)

## 🔗 Related Projects

- **[ZbudujKompa](https://zbudujkompa.dawidolko.pl)**: build your PC without guessing

## 💖 Support

RigReady will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
