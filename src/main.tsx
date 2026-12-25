import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('#root がない')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// 端末への保存（1.5MBほど）は、表示と回線を取り合わないよう、画面が出そろってから始める
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = () => window.setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 4000)
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
