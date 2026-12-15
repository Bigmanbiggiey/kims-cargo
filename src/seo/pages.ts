import { site } from '../content/site'
import { type Locale, translate } from '../i18n/locale'
import type { MessageKey } from '../i18n/types'

// Every public page, once. The build-time prerender, the sitemap and the browser tab title all read
// this table, so a page's title and description cannot drift between them.

export type PageId = 'home' | 'services' | 'fleet' | 'routes' | 'about' | 'contact' | 'quote' | 'privacy'

export type PageMeta = {
  id: PageId
  /** Path after the language prefix: '/' is the home page. */
  path: string
  /** Short page name; the tab title is "<name> | Kims Cargo & Logistics" (home has its own). */
  titleKey: MessageKey
  descriptionKey: MessageKey
}

export const pages: readonly PageMeta[] = [
  { id: 'home', path: '/', titleKey: 'seo.homeTitle', descriptionKey: 'seo.home' },
  { id: 'services', path: '/services', titleKey: 'services.title', descriptionKey: 'seo.services' },
  { id: 'fleet', path: '/fleet', titleKey: 'fleet.title', descriptionKey: 'seo.fleet' },
  { id: 'routes', path: '/routes', titleKey: 'routes.title', descriptionKey: 'seo.routes' },
  { id: 'about', path: '/about', titleKey: 'about.title', descriptionKey: 'seo.about' },
  { id: 'contact', path: '/contact', titleKey: 'contact.title', descriptionKey: 'seo.contact' },
  { id: 'quote', path: '/quote', titleKey: 'quote.title', descriptionKey: 'seo.quote' },
  { id: 'privacy', path: '/privacy', titleKey: 'privacy.title', descriptionKey: 'seo.privacy' },
]

export function pageById(id: PageId): PageMeta {
  const page = pages.find((p) => p.id === id)
  if (!page) throw new Error(`Unknown page: ${id}`)
  return page
}

/** "<page name> | Kims Cargo & Logistics"; the home page title already contains the name. */
export function formatTitle(name: string): string {
  return `${name} | ${site.brandName}`
}

export function documentTitle(locale: Locale, page: PageMeta): string {
  const name = translate(locale, page.titleKey)
  return page.id === 'home' ? name : formatTitle(name)
}
