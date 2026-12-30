# devzone-site

**https://simbienvenuehoulboumi.github.io/devzone-site/**

The devzone website: what devzone does, how to install it, how to use it. One page, in French and English.

- `site/` is published as it is: one `index.html`, two fonts, no build step, no tracking, no cookies.
- Each English text sits beside the French one, in `data-en`; texts made by the script use `t(french, english)`.
- `npm ci && npm test` runs the checks (needs `npx playwright install chromium` once). To look at the page: `python3 -m http.server --directory site`.

## Publication

The `site` workflow checks `main`, then publishes it on GitHub Pages. Setting the repository variable `SITE_LIVE` to
anything but `true` stops new publications.

The fonts, Archivo and Hanken Grotesk, are under the SIL Open Font License (`site/fonts/OFL-*.txt`).

## Licence

[Business Source License 1.1](LICENSE): free to use, production included; not to be sold or offered to third parties as a
service. Each version becomes Apache 2.0 four years after its publication.
