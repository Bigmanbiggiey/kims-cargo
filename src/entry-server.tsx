// Build-time entry for prerendering (scripts/prerender.mjs). Not part of the browser bundle.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'

export { contentLang, locales, localePath } from './i18n/locale'
export { buildHead, buildRobots, buildSitemap } from './seo/head'
export { pages } from './seo/pages'

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}
