# v-santos-eng.github.io

Portfolio of Vinícius Santos: plain HTML, CSS and JavaScript on GitHub Pages.

## Editing

Edit `src/`, never the generated pages (`index.html`, `en/`, `projetos/`).

- `src/layout.html`: head, header and contact, shared by every page
- `src/home.html` and one file per project
- `src/pages.mjs`: address, title and description of each page
- `src/figs/`: the illustrations

Portuguese is the text; English sits next to it in `data-en`. Keep each translated element on one line.

```bash
npm ci
npx playwright install
npm run build   # writes the pages in both languages
npm test        # checks the pages are up to date, then tests in Chromium, Firefox and WebKit
```

Visits are counted by GoatCounter, without cookies; see `src/layout.html`.

The tests serve the site with Python 3. The logo guide is in `brand/README.md`.
