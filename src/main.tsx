import { StrictMode, lazy, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { forceFullMotion } from './lib/gsap'

if (forceFullMotion) document.documentElement.classList.add('motion-full')

const MenuPage = lazy(() => import('./pages/MenuPage.tsx'))
const BuildThaliPage = lazy(() => import('./pages/BuildThaliPage.tsx'))
const PayPage = lazy(() => import('./pages/PayPage.tsx'))

const lazyPage = (page: ReactNode) => (
  <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-ivory text-muted">Loading…</div>}>
    {page}
  </Suspense>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/menu" element={lazyPage(<MenuPage />)} />
        <Route path="/build-thali" element={lazyPage(<BuildThaliPage />)} />
        <Route path="/pay" element={lazyPage(<PayPage />)} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
