import { Routes, Route, Navigate } from 'react-router-dom'
import Builder from './pages/builder'
import Landing from './pages/landing'
import Info from './pages/info'
import Auth from './pages/auth'
import Onboarding from './pages/onboarding'
import ScrollToTop from './components/shared/scroll-to-top'
import './App.css'

// Mapa de rutas de la aplicación.
function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/informacion" element={<Info />} />

        {/* Login y registro comparten el mismo componente para animar el panel deslizante */}
        <Route path="/login" element={<Auth modo="login" />} />
        <Route path="/registro" element={<Auth modo="registro" />} />

        {/* Cuestionario en 3 pasos tras el registro */}
        <Route path="/onboarding" element={<Onboarding />} />

        {/* Simulador 3D */}
        <Route path="/workspace" element={<Builder />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
