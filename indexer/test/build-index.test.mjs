import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'node:http'
import { buildEntry, lastDays, mirrorDownloads, readmeSummary } from '../scripts/build-index.mjs'

const lists = { curated: new Set(['mushin-plugin-weather']), blocked: new Set(['mushin-plugin-bad']) }

const doc = {
  name: 'mushin-plugin-weather',
  'dist-tags': { latest: '1.1.0', next: '1.2.0-next.1' },
  time: { '1.0.0': '2026-01-01T00:00:00Z', '1.1.0': '2026-02-01T00:00:00Z' },
  readme: '[![npm](https://img.shields.io/npm/v/x)](https://npm.im/x)\n\n# Weather\n\nSends the weather.',
  versions: {
    '1.0.0': { name: 'mushin-plugin-weather', version: '1.0.0', mushin: { kind: 'app', requires: { mushin: '>=0.3.0' } } },
    '1.1.0': {
      name: 'mushin-plugin-weather', version: '1.1.0', license: 'MIT', repository: { url: 'git+https://github.com/a/weather.git' },
      mushin: { kind: 'app', category: 'feature', displayName: { en: 'Weather', 'zh-CN': '天气' }, requires: { mushin: '>=0.4.0' } },
    },
  },
}
const found = { package: { name: 'mushin-plugin-weather', publisher: { username: 'GitHub Actions', trustedPublisher: { id: 'github' } } }, downloads: { weekly: 120 } }

test('an entry carries the manifest, versions, downloads and publishing facts', () => {
  const entry = buildEntry(doc, found, lists)
  assert.deepEqual(entry.versions, [
    { version: '1.1.0', mushin: '>=0.4.0', time: '2026-02-01T00:00:00Z' },
    { version: '1.0.0', mushin: '>=0.3.0', time: '2026-01-01T00:00:00Z' },
  ])
  assert.equal(entry.version, '1.1.0')
  assert.equal(entry.next, '1.2.0-next.1')
  assert.equal(entry.trusted, true)
  assert.equal(entry.curated, true)
  assert.equal(entry.official, false)
  assert.equal(entry.repository, 'https://github.com/a/weather')
  assert.equal(entry.readme, '# Weather\n\nSends the weather.')
})

test('blocked, deprecated and manifest-less packages are left out', () => {
  assert.equal(buildEntry({ ...doc, name: 'mushin-plugin-bad' }, found, lists), undefined)
  assert.equal(buildEntry({ ...doc, versions: { '1.1.0': { ...doc.versions['1.1.0'], deprecated: 'no' } } }, found, lists), undefined)
  assert.equal(buildEntry({ ...doc, versions: { '1.1.0': { name: 'x', version: '1.1.0' } } }, found, lists), undefined)
})

test('a long README is cut at a paragraph', () => {
  const long = `${'a'.repeat(900)}\n\n${'b'.repeat(900)}`
  assert.equal(readmeSummary(long), `${'a'.repeat(900)}\n\n…`)
})

test('downloads are the last 30 whole days from npmmirror, summed, and nothing when it does not say', async () => {
  assert.deepEqual(lastDays(30, new Date('2026-12-08T18:30:00Z')), { from: '2026-11-08', to: '2026-12-07' })
  const asked = []
  const server = createServer((req, res) => {
    asked.push(req.url)
    if (req.url.endsWith('/missing')) {
      res.statusCode = 404
      return res.end('{"error":"[NOT_FOUND] missing not found"}')
    }
    res.end(JSON.stringify({ downloads: [{ day: '2026-11-13', downloads: 33 }, { day: '2026-11-14', downloads: 16 }] }))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const api = `http://127.0.0.1:${server.address().port}/downloads/range/`
  const range = { from: '2026-11-08', to: '2026-12-07' }
  try {
    assert.equal(await mirrorDownloads('@mushinjs/plugin-storage', range, api), 49)
    assert.equal(asked[0], '/downloads/range/2026-11-08:2026-12-07/@mushinjs/plugin-storage')
    assert.equal(await mirrorDownloads('missing', range, api), undefined)
  } finally {
    server.close()
  }
})
