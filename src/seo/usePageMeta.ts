import { useEffect } from 'react'
import { translate, useLocale } from '../i18n/locale'
import { documentTitle, pageById, type PageId } from './pages'

/**
 * Keeps the tab title and meta description in step with the page after in-app navigation.
 * The first load already has both in the prerendered HTML.
 */
export function usePageMeta(id: PageId) {
  const locale = useLocale()
  useEffect(() => {
    const page = pageById(id)
    document.title = documentTitle(locale, page)
    document.querySelector('meta[name="description"]')?.setAttribute('content', translate(locale, page.descriptionKey))
  }, [id, locale])
}
