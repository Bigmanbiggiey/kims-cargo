import { site } from '../content/site'
import { contentLang, type Locale, localePath, locales, translate } from '../i18n/locale'
import { telHref } from '../lib/links'
import { documentTitle, type PageMeta, pages } from './pages'

// Builds the <head> tags for one prerendered page (build time only; see scripts/prerender.mjs).
//
// Indexing is OFF unless the build is told otherwise (SITE_INDEXABLE=true), so preview and
// pre-launch builds never get into search results. Absolute URLs (canonical, sitemap, social
// image) need SITE_URL, the production address, which is not decided yet (domain: open issue 4).

export type HeadOptions = {
  /** Production origin, e.g. "https://example.co.ke". Without it, URL-based tags are left out. */
  siteUrl?: string
  /** True only for the approved production launch build. */
  indexable: boolean
}

export const SOCIAL_IMAGE = { path: '/brand/social-card.png', width: 1200, height: 630 } as const

/** Swahili pages are published (indexed, linked with hreflang) only once translations exist (D-29). */
export function swahiliPublished(): boolean {
  return contentLang('sw') === 'sw'
}

export function publishedLocales(): Locale[] {
  return locales.filter((l) => l === 'en' || swahiliPublished())
}

export function absoluteUrl(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, '')}${path}`
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const OG_LOCALE: Record<Locale, string> = { en: 'en_KE', sw: 'sw_KE' }

export function buildHead(locale: Locale, page: PageMeta, options: HeadOptions): string {
  const { siteUrl } = options
  const published = publishedLocales().includes(locale)
  const title = documentTitle(locale, page)
  const description = translate(locale, page.descriptionKey)
  // An unpublished language version points search engines at the English page instead.
  const canonicalLocale: Locale = published ? locale : 'en'

  const tags: string[] = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${options.indexable && published ? 'index, follow' : 'noindex, nofollow'}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.brandName)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[contentLang(locale)]}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]

  if (siteUrl) {
    const url = absoluteUrl(siteUrl, localePath(canonicalLocale, page.path))
    tags.push(
      `<link rel="canonical" href="${escapeHtml(url)}" />`,
      `<meta property="og:url" content="${escapeHtml(url)}" />`,
      `<meta property="og:image" content="${escapeHtml(absoluteUrl(siteUrl, SOCIAL_IMAGE.path))}" />`,
      `<meta property="og:image:width" content="${SOCIAL_IMAGE.width}" />`,
      `<meta property="og:image:height" content="${SOCIAL_IMAGE.height}" />`,
      `<meta property="og:image:alt" content="${escapeHtml(site.brandName)}" />`,
    )
    if (published && publishedLocales().length > 1) {
      for (const l of publishedLocales()) {
        tags.push(`<link rel="alternate" hreflang="${l}" href="${escapeHtml(absoluteUrl(siteUrl, localePath(l, page.path)))}" />`)
      }
      tags.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtml(absoluteUrl(siteUrl, localePath('en', page.path)))}" />`)
    }
    if (page.id === 'home') tags.push(businessJsonLd(siteUrl))
  }

  return tags.join('\n    ')
}

/**
 * schema.org description of the business, built only from confirmed facts in content/site.ts.
 * No street address yet (yard address not confirmed), so it is left out rather than guessed.
 */
export function businessJsonLd(siteUrl: string): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.brandName,
    url: absoluteUrl(siteUrl, localePath('en', '/')),
    logo: absoluteUrl(siteUrl, '/brand/logo-dark.png'),
    image: absoluteUrl(siteUrl, SOCIAL_IMAGE.path),
    telephone: site.phones.map((p) => telHref(p.display).replace('tel:', '')),
    email: site.email,
    areaServed: ['Nairobi', 'Kajiado', 'Machakos', 'Thika', 'Nakuru', 'Eldoret', 'Mombasa'],
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '06:00',
      closes: '19:00',
    },
  }
  // "<" is escaped so the JSON can never close the <script> element early.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

/** sitemap.xml for the published pages. Needs the production origin. */
export function buildSitemap(siteUrl: string): string {
  const urls = publishedLocales().flatMap((l) =>
    pages.map((p) => `  <url><loc>${escapeHtml(absoluteUrl(siteUrl, localePath(l, p.path)))}</loc></url>`),
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

export function buildRobots(options: HeadOptions): string {
  if (!options.indexable || !options.siteUrl) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(options.siteUrl, '/sitemap.xml')}\n`
}
