// Prerenders every page in every language to static HTML after `vite build` (D-13), so search engines
// and link previews (WhatsApp, Facebook, X) see real content, titles and descriptions without running JS.
//
//   dist/en.html, dist/en/fleet.html, ... dist/sw/privacy.html   (served as /en, /en/fleet with Vercel cleanUrls)
//   dist/robots.txt, dist/sitemap.xml (sitemap only when SITE_URL is set)
//   dist/index.html stays the empty app shell for every other address (redirects, not-found page).
//
// Environment (build time only, not bundled):
//   SITE_URL        production origin, e.g. https://example.co.ke. Needed for canonical, social image and sitemap.
//   SITE_INDEXABLE  "true" only for the approved launch build. Anything else keeps every page noindex.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const serverDir = join(root, 'dist-ssr')

const siteUrl = process.env.SITE_URL?.trim() || undefined
const indexable = process.env.SITE_INDEXABLE === 'true'

if (siteUrl && !/^https:\/\/[^/\s]+$/.test(siteUrl.replace(/\/+$/, ''))) {
  throw new Error(`SITE_URL must be an https origin with no path, got "${siteUrl}"`)
}
if (indexable && !siteUrl) {
  throw new Error('SITE_INDEXABLE=true needs SITE_URL (canonical links and the sitemap need the production address).')
}

const server = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const HEAD_TAGS = /<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>\s*<meta name="robots"[^>]*>/
const ROOT = '<div id="root"></div>'
if (!HEAD_TAGS.test(template) || !template.includes(ROOT)) {
  throw new Error('index.html no longer has the <title>, description, robots and #root markers prerender.mjs replaces.')
}

const options = { siteUrl, indexable }
let count = 0
for (const locale of server.locales) {
  for (const page of server.pages) {
    const url = server.localePath(locale, page.path)
    const body = server.render(url)
    if (!body.includes('id="main"')) throw new Error(`Prerender of ${url} produced no page content`)

    const html = template
      .replace(HEAD_TAGS, () => server.buildHead(locale, page, options))
      // The language the text is actually in: Swahili pages stay "en" until translations exist (WCAG 3.1.1).
      .replace('<html lang="en">', `<html lang="${server.contentLang(locale)}">`)
      .replace(ROOT, () => `<div id="root">${body}</div>`)

    const file = join(dist, `${url.slice(1)}.html`)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html)
    count++
  }
}

await writeFile(join(dist, 'robots.txt'), server.buildRobots(options))
if (siteUrl) await writeFile(join(dist, 'sitemap.xml'), server.buildSitemap(siteUrl))
await rm(serverDir, { recursive: true, force: true })

console.log(
  `prerendered ${count} pages · ${indexable ? 'INDEXABLE' : 'noindex'} · ${siteUrl ? `site ${siteUrl}` : 'no SITE_URL (no canonical, social image or sitemap)'}`,
)
