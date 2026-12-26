import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './styles/global.css'
import './styles/landing.css'
import './styles/auth.css'
import './styles/info.css'
import './styles/onboarding.css'
import './styles/admin.css'
import './styles/chat.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
