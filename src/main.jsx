import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { BrowserRouter } from 'react-router-dom';
import "./i18n"

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)

// The build writes every page as finished HTML (scripts/prerender.mjs) and React
// takes that over. The dev server sends an empty root, so React renders it there.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
