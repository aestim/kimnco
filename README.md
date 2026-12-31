# kimnco

Production frontend codebase for a live company website built with **React** and **Vite**.  
This application is actively used in a real business environment and deployed for public access.

🔗 **Live demo:** https://kimnco.co.kr

🔗 **Technical Blog:** https://blog.minsung.dev/blog/company-website

---

## 🚀 Features

- Bilingual (Korean / English) routes under `/ko` and `/en` with react-i18next
- Portfolio page with an interactive Kakao Map (SDK loaded only on that page)
- Contact form via EmailJS with a honeypot field for spam bots
- Every page is written as finished HTML at build time, with its text, title, description, Open Graph, hreflang
  and JSON-LD. Search engines and link previews that don't run JavaScript (KakaoTalk, Naver) see the whole page
- `sitemap.xml` and real 404 pages in both languages
- Security headers and Content-Security-Policy via `public/_headers`

---

## 📦 Getting Started

### 1. Clone the repository

    git clone https://github.com/aestim/kimnco.git
    cd kimnco

### 2. Install dependencies

Use the Node version in `.nvmrc`.

    npm install

### 3. Configure environment variables

Create `.env` (or use the committed `.env.production` values):

    VITE_KAKAO_MAP_API_KEY=...
    VITE_APP_EMAILJS_SERVICE_ID=...
    VITE_APP_EMAILJS_TEMPLATE_ID=...
    VITE_APP_EMAILJS_PUBLIC_KEY=...

These are client-side keys and end up in the public bundle. Restrict them to the site's domain
in the Kakao Developers console and the EmailJS dashboard.

### 4. Run the development server

    npm run dev

The app will be available at:

    http://localhost:5173

---

## 📜 Scripts

| Script            | Description                                                              |
| ----------------- | ------------------------------------------------------------------------ |
| `npm run dev`     | Start the Vite dev server                                                |
| `npm run build`   | Build to `dist/`, then write every page as HTML (`scripts/prerender.mjs`) |
| `npm test`        | Check texts, project data, the pages in `dist/` and how they behave in Chrome (run the build first; needs Google Chrome) |
| `npm run lint`    | Run ESLint                                                               |
| `npm run preview` | Preview the production build locally                                     |

`npx wrangler dev` serves `dist/` the way Cloudflare does, with the redirects, headers and 404 pages.

GitHub Actions runs lint, build and tests on every pull request and on `main`.

---

## 📁 Project Structure

    kimnco/
    ├─ public/                  # Static assets, _headers, _redirects, robots.txt
    ├─ scripts/
    │  └─ prerender.mjs         # Post-build: every page as HTML, 404 pages, sitemap
    ├─ src/
    │  ├─ components/           # Pages (HomePage, Portfolio, Contact, Legal) and sections
    │  ├─ data/                 # Portfolio properties and featured projects
    │  ├─ locales/              # ko.json / en.json (UI copy and SEO meta)
    │  ├─ App.jsx               # Routes and the /:lang layout
    │  ├─ site.js               # Site address, languages and pages (shared with the build script and tests)
    │  ├─ entry-server.jsx      # Renders one page to HTML, for the build script
    │  ├─ i18n.js
    │  └─ main.jsx              # Starts the app in the browser
    ├─ tests/
    ├─ index.html               # Template: the build script fills <!--page-head--> and #root
    └─ wrangler.jsonc           # Cloudflare Workers static assets config

---

## 🧩 How a page loads

The browser gets the finished HTML, and React then takes over the same markup (`hydrateRoot` in `src/main.jsx`).
The first render in the browser therefore has to match the HTML exactly. Anything the build can't know, such as the
query string, the hash or today's date, has to wait for `useHydrated()` (`src/useHydrated.js`).

---

## 🛠 Tech Stack

- React 19, React Router 7
- Vite
- Tailwind CSS
- i18next
- ESLint

---

## 🚀 Deployment

Deployed on **Cloudflare Workers (static assets)** through the Cloudflare dashboard's Git integration.
Pushing to `main` builds with `npm run build` and serves `dist/` using the settings in `wrangler.jsonc`:

- `html_handling: drop-trailing-slash` serves pages at `/ko/portfolio` (matching canonical URLs and the sitemap)
- `not_found_handling: 404-page` answers unknown addresses with the nearest `404.html` and a 404 status

---

## 📄 License

No open-source license. All rights reserved.

The source is public to read, but the code, photos and logos may not be reused without permission.
Contractor logos belong to their owners. The home page uses locally stored marks from
[GS E&C](https://www.gsenc.com/ko/company/press/ci),
[Doosan E&C](https://doosanenc.com/channel/ci/ciInfo.do),
[DL Holdings](https://www.dlholdings.co.kr/) and
[Daelim](https://www.daelim.co.kr/ko/pc/pr-room/ci.do).
The contractor links show completed projects. The [Bupyeong project notice](https://www.dlcon-apt.co.kr/danji/191150/static/media/guidebook.8ab6a926.pdf#page=20)
lists both Samho and Daelim Corporation as contractors.
