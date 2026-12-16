import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log('%cnunuisbest', 'color:#ffe600;background:#e8102e;font:bold 20px sans-serif;padding:4px 10px')
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
