import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from '../shared/logo'
import Icon from '../shared/icon'
import ThemeToggle from '../shared/theme-toggle'

const links = [
  { to: '/#inicio', label: 'Inicio' },
  { to: '/#que-es', label: 'Qué es' },
  { to: '/informacion', label: 'Información' },
]

export default function Navbar() {
  const [abierto, setAbierto] = useState(false)
  const { pathname, hash } = useLocation()
  const cerrar = () => setAbierto(false)

  function esActivo(to: string) {
    if (to === '/informacion') return pathname === '/informacion'
    if (to === '/#que-es') return pathname === '/' && hash === '#que-es'
    if (to === '/#inicio') return pathname === '/' && (hash === '' || hash === '#inicio')
    return false
  }

  return (
    <header className="navbar">
      <div className="bmp-wrap navbar-inner">
        <Link to="/" className="navbar-logo" onClick={cerrar}>
          <Logo />
        </Link>

        <nav className={`navbar-links ${abierto ? 'open' : ''}`} aria-label="Navegación principal">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={cerrar}
              aria-current={esActivo(l.to) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
          {/* Acciones solo visibles dentro del menú móvil */}
          <div className="navbar-mobile-actions">
            <Link to="/login" className="btn btn-ghost" onClick={cerrar}>
              Iniciar sesión
            </Link>
            <Link to="/registro" className="btn btn-primary" onClick={cerrar}>
              Crear cuenta
            </Link>
          </div>
        </nav>

        <div className="navbar-right">
          <ThemeToggle />
          <div className="navbar-actions">
            <Link to="/login" className="btn btn-ghost">
              Iniciar sesión
            </Link>
            <Link to="/registro" className="btn btn-primary">
              Crear cuenta
            </Link>
          </div>
          <button
            type="button"
            className="navbar-toggle"
            onClick={() => setAbierto(!abierto)}
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={abierto}
          >
            <Icon name={abierto ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
