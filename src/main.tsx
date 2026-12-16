import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './app.css'
import './phone/phone.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Makes the app work offline once installed. Not in dev, where the cache would get in the way of Vite.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {})
}
