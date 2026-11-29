# Mushin.js plugin market

The plugin market of [Mushin.js](https://github.com/mushinjs/mushin):

- **The site**: https://mushinjs.github.io/market/ — browse and search plugins, read about one, and see how to install
  it. Every plugin page has a link to share, such as `#/plugin/@mushinjs/plugin-adapter-onebot`.
- **The index**: https://mushinjs.github.io/market/index.json — the same data, which the Mushin.js dashboard reads for
  Plugins → Market.

Both are published to GitHub Pages by `.github/workflows/index.yml` every 30 minutes, from npm: every package with the
`mushin-plugin` keyword and a `mushin` field in its `package.json`. How a plugin gets in, and how picked and blocked
plugins work, is in [indexer/README.md](indexer/README.md).

## Folders

```
src/        the site: Vite, Vue and TypeScript; it reads ./index.json at run time
indexer/    builds index.json from the npm registry (no dependencies), with its tests and the picked and blocked lists
.github/    the workflow that builds the site and the index and publishes both
```

## Working on it

Node.js 22.13 or newer.

```sh
npm install
npm run index     # builds public/index.json from npm, for the site to read while developing
npm run dev       # http://localhost:5173/market/
npm run build     # type check and build into dist/
npm test          # the indexer's tests
```

The workflow builds the site, writes `index.json` into what it publishes, and deploys both; the repository's Pages
source is GitHub Actions.
