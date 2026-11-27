import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { forceFullMotion } from './lib/gsap'

if (forceFullMotion) document.documentElement.classList.add('motion-full')

const MenuPage = lazy(() => import('./pages/MenuPage.tsx'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route
          path="/menu"
          element={
            <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-ivory text-muted">Loading…</div>}>
              <MenuPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
