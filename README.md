![The Illustrated Engineer. Palash Kulkarni sits beside a blue curve marking the six chapters of the journey.](docs/readme/banner.webp)

**Six chapters. One engineer in the making.** · [Experience the journey ↗](https://palash-being-built.vercel.app/)

[The journey](#01--the-journey) · [Behind the engineering](#02--behind-the-engineering) · [Run locally](#03--run-locally)

I could have built a portfolio with a few project cards, a skills section and a contact form. Instead, I built an illustrated version of myself and made him talk about engineering. The result is a continuous story about what I’ve built, how I think and what keeps me curious.

## 01 / The journey

1. **The Person** — A hello and the question that gets me started.
2. **The Foundations** — The ideas and education shaping how I think.
3. **The Work** — Four projects that began with four different questions.
4. **The Contributions** — GitHub, open source and the people you build alongside.
5. **The Problem Solver** — What happens when practice becomes a pursuit.
6. **The Ending** — A farewell, with a nod to the starting grid.

### Four projects, four questions

![Four exhibit panels showing the restaurant menu and kitchen ticket, Rescuel’s simulated ride, QuantumTrade’s synthetic market tape and the portfolio’s layered character scene.](docs/readme/exhibits.webp)

- [**AI-Assisted Restaurant Co-Pilot**](https://github.com/PalashKulkarni/AI-Assited-Restaurant-Co-Pilot) — How can software help turn an order into a kitchen ticket?
- [**Rescuel**](https://github.com/PalashKulkarni/Rescuel) — How might a rider confirm or cancel an SOS after a suspected impact?
- [**QuantumTrade**](https://github.com/PalashKulkarni/quantumtrade) — How do eight rules turn the same market tape into buy, sell or hold votes?
- [**The Illustrated Engineer**](https://github.com/PalashKulkarni/The-Illustrated-Engineer) — How do character, type and dialogue share one scene?

The restaurant and Rescuel exhibits use simulated orders and ride telemetry. QuantumTrade runs its adapted rule engine on synthetic market data. The portfolio exhibit shows the actual layers behind its presentation.

## 02 / Behind the engineering

Built with **Next.js App Router**, **React**, **TypeScript**, **CSS Modules**, **SVG** and **Canvas 2D**.

- Native scroll position drives each exhibit. A separate presentation clock eases the motion toward that position, so the scenes also make sense in reverse.
- Ten transparent WebM performances drive dialogue from the media clock. WebP stills and transcripts provide fallbacks, and audio is opt-in.
- GitHub activity is fetched server-side, with caching and a dated fallback. GA4 records journey events only after consent on the production site.

| Where | What lives there |
| --- | --- |
| `src/app`, `src/config` | Routes, metadata and site configuration |
| `src/features/journey` | Chapters, character playback and scroll behaviour |
| `src/content`, `src/lib` | Editorial content, motion cues, analytics and GitHub data |
| `public/illustrated`, `tests`, `docs` | Runtime media, regression checks and technical guides |

## 03 / Run locally

Use **Node.js 24** and **npm**.

~~~sh
git clone https://github.com/PalashKulkarni/The-Illustrated-Engineer.git
cd The-Illustrated-Engineer
npm ci
npm run dev
~~~

Open [localhost:3000](http://localhost:3000/). Local development needs no private credentials. Optional settings are listed in [.env.example](.env.example).

Stop the development server before running the production build in the same checkout.

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
~~~

[Character media](docs/media.md) · [Analytics](docs/analytics.md) · [Deployment](docs/deployment.md) · [Maintenance](docs/maintenance.md)

## To be continued.

There’s still a lot to learn, a lot to build, and probably a few more semicolons to forget.

![Palash gives a two-finger farewell against a sunset skyline beneath the words “Barely lights out.”, an echo of the final chapter.](docs/readme/farewell.webp)

**Palash Kulkarni** · [GitHub](https://github.com/PalashKulkarni) · [LinkedIn](https://www.linkedin.com/in/palash-kulkarni-306b7838a/) · [Email](mailto:palashkulkarni737@gmail.com)

*Built by Palash. Including Palash.*
