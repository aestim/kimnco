import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import i18n from './i18n'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

// Renders one URL to HTML. Used at build time only, by scripts/prerender.mjs.
// Keep the wrappers the same as in main.jsx, which hydrates this HTML.
export async function render(url, lang) {
  await i18n.changeLanguage(lang)
  return renderToString(
    <StrictMode>
      <ErrorBoundary>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </ErrorBoundary>
    </StrictMode>,
  )
}
