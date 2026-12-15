import { describe, expect, it } from 'vitest'
import { buildHead, buildRobots, buildSitemap, businessJsonLd, escapeHtml, publishedLocales } from './head'
import { documentTitle, pageById, pages } from './pages'

const SITE = 'https://example.co.ke'
const fleet = pageById('fleet')

describe('page head', () => {
  it('is noindex by default, so preview and pre-launch builds stay out of search results', () => {
    const head = buildHead('en', fleet, { indexable: false })
    expect(head).toContain('<meta name="robots" content="noindex, nofollow" />')
    expect(head).toContain('<title>Fleet | Kims Cargo &amp; Logistics</title>')
    expect(head).toContain('name="description"')
  })

  it('leaves out URL-based tags when the production address is unknown', () => {
    const head = buildHead('en', fleet, { indexable: false })
    expect(head).not.toContain('canonical')
    expect(head).not.toContain('og:image')
    expect(head).not.toContain('og:url')
  })

  it('indexes published pages in the launch build, with canonical and social image', () => {
    const head = buildHead('en', fleet, { siteUrl: `${SITE}/`, indexable: true })
    expect(head).toContain('<meta name="robots" content="index, follow" />')
    expect(head).toContain(`<link rel="canonical" href="${SITE}/en/fleet" />`)
    expect(head).toContain(`<meta property="og:image" content="${SITE}/brand/social-card.png" />`)
  })

  it('keeps Swahili pages out of search and points them at English until translations exist (D-29)', () => {
    expect(publishedLocales()).toEqual(['en'])
    const head = buildHead('sw', fleet, { siteUrl: SITE, indexable: true })
    expect(head).toContain('noindex')
    expect(head).toContain(`<link rel="canonical" href="${SITE}/en/fleet" />`)
    expect(head).not.toContain('hreflang')
  })

  it('gives every page its own title and description', () => {
    const titles = pages.map((p) => documentTitle('en', p))
    expect(new Set(titles).size).toBe(pages.length)
    for (const p of pages) expect(buildHead('en', p, { indexable: false })).not.toMatch(/content="(seo|[a-z]+)\.[a-zA-Z]+"/)
    expect(documentTitle('en', pageById('home'))).toBe('Kims Cargo & Logistics | Haulage around Nairobi and beyond')
  })

  it('escapes text placed in HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;')
  })

  it('describes the business from confirmed facts only, with no street address', () => {
    const tag = businessJsonLd(SITE)
    const json = JSON.parse(tag.replace(/^<script[^>]*>|<\/script>$/g, ''))
    expect(json.telephone).toEqual(['+254745822788', '+254783330889'])
    expect(json.address).toBeUndefined()
    expect(tag.slice(0, -'</script>'.length)).not.toMatch(/<(?!script)/)
    expect(buildHead('en', pageById('home'), { siteUrl: SITE, indexable: false })).toContain('application/ld+json')
    expect(buildHead('en', fleet, { siteUrl: SITE, indexable: false })).not.toContain('application/ld+json')
  })
})

describe('robots.txt and sitemap', () => {
  it('blocks all crawling unless the build is the indexable launch build', () => {
    expect(buildRobots({ indexable: false, siteUrl: SITE })).toBe('User-agent: *\nDisallow: /\n')
    expect(buildRobots({ indexable: true })).toBe('User-agent: *\nDisallow: /\n')
    expect(buildRobots({ indexable: true, siteUrl: SITE })).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  it('lists every published page once', () => {
    const xml = buildSitemap(SITE)
    expect(xml.match(/<url>/g)).toHaveLength(pages.length)
    expect(xml).toContain(`<loc>${SITE}/en/privacy</loc>`)
    expect(xml).not.toContain('/sw')
  })
})
