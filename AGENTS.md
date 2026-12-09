# AGENTS.md

Personal portfolio site (single page, ES/EN) for Marcos Martin.

## Layout

- The app lives in `portfolioAnimado/`, not the repo root. There is no root `package.json`; npm commands at the root fail. `cd portfolioAnimado` first.
- React 18 + Vite 4 + SCSS, plain JS/JSX (no TypeScript, despite `@types` dev deps). No router: sections are anchors (`#inicio`, `#servicios`, `#proyectos`, `#sobre-mi`, `#contacto`).
- Deploy: Vercel with Root Directory `portfolioAnimado`, output `dist`, domain martinmarcos.net.ar.

## Commands (run in `portfolioAnimado/`)

- `npm run dev` — Vite dev server (default port 5173)
- `npm run lint` — ESLint with `--max-warnings 0`; warnings fail the command
- `npm run build` / `npm run preview`
- No test suite is configured. Verify changes with lint + build, plus manual browser checks for visual work.

## Architecture

- Entry: `src/main.jsx` → `LanguageProvider` → `App.jsx`.
- App order: `Preloader`, `Cursor`, `Navbar`, `main` [`LaptopDive`, `Parallax` (services), `Services`, `About`, `Contact`], `Footer`.
- `components/laptopdive/` is the hero+projects scroll-jacked scene that replaced the old Hero/Portfolio sections. `components/hero/` and `components/portfolio/` still exist but are NOT rendered — editing them has no visible effect.
- `LaptopDive` scales a fixed 1440×810 design frame via `pose()`. `NAV_H = 74` must stay in sync with the navbar height (`.navbarInner` is 74px). It captures wheel/touch/keys while `scrollY <= 4` until released; `prefers-reduced-motion` skips glides.
- i18n: all copy lives in `src/content.js` under `es` / `en`; components read it via `useLang()` (`t.nav`, `t.dive`, `t.portfolio.items`, …). Update both languages.
- Fonts come from Google Fonts in `index.html`: DM Sans (body), Inter Tight (display/wordmark), Caveat Brush (script), Anton (ticket titles). Reuse them instead of adding new fonts.
- Tokens live in `src/app.scss` (`--bg`, `--accent: #ff9f1c`, …). Component styles are colocated SCSS files imported by their JSX.

## Gotchas

- The preloader only runs when the URL has no hash and reduced motion is off (`components/preloader/intro.js`). With a hash or reduced motion the site starts already "live" — handy for testing without waiting through the intro.
- The contact form posts to Supabase via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (public fallbacks in `Contact.jsx`). The README still mentions EmailJS — it is stale; trust `.env.example` and the code.
- `dist/` is build output (gitignored) — never edit by hand. `.playwright-mcp/` holds browser artifacts and is untracked.
