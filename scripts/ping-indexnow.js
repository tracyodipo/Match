// Tells IndexNow search engines (Bing and others) which pages are new or changed.
//   npm run build && npm run indexnow          every URL in dist/sitemap.xml
//   npm run indexnow -- /pricing/ /causes/     only these paths or full URLs
// Run it after the Netlify deploy has finished, so crawlers find the new pages.
import fs from 'node:fs'
import { SITE_URL } from '../src/lib/site.js'

const KEY = 'a487ad91984844e9ae224a462d64d0e8' // also the name and content of the file in public/
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const KEY_URL = `${SITE_URL}/${KEY}.txt`

function fail(message) {
  console.error('indexnow: ' + message)
  process.exit(1)
}

function sitemapUrls() {
  const file = new URL('../dist/sitemap.xml', import.meta.url)
  if (!fs.existsSync(file)) fail('dist/sitemap.xml is missing. Run npm run build first.')
  return [...fs.readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
}

const args = process.argv.slice(2)
const urlList = args.length ? args.map(a => new URL(a, SITE_URL).href) : sitemapUrls()
const foreign = urlList.filter(u => new URL(u).origin !== SITE_URL)
if (foreign.length) fail(`only ${SITE_URL} URLs can be sent, not ${foreign[0]}`)
if (!urlList.length) fail('no URLs to send.')

// The engines check this file, so sending before it is live would be rejected
const live = await fetch(KEY_URL).then(r => r.ok ? r.text() : '').catch(() => '')
if (live.trim() !== KEY) fail(`${KEY_URL} is not live yet. Deploy the site, then run this again.`)

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: KEY_URL, urlList })
}).catch(error => fail('could not reach IndexNow: ' + error.message))

if (response.status !== 200 && response.status !== 202) {
  fail(`rejected with HTTP ${response.status} ${response.statusText} ${await response.text()}`)
}
console.log(`indexnow: HTTP ${response.status}, ${urlList.length} URL${urlList.length === 1 ? '' : 's'} sent.`)
