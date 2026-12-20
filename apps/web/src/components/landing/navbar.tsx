import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from '../shared/logo'
import Icon from '../shared/icon'
import ThemeToggle from '../shared/theme-toggle'
import { esAdministrador, obtenerUsuarioActual } from '../../services/auth'

const links = [
  { to: '/#inicio', label: 'Inicio' },
  { to: '/#que-es', label: 'Qué es' },
  { to: '/informacion', label: 'Información' },
]

export default function Navbar() {
  const [abierto, setAbierto] = useState(false)
  const { pathname, hash } = useLocation()
  const usuario = obtenerUsuarioActual()
  const admin = esAdministrador(usuario)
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
          {admin && (
            <Link to="/admin" onClick={cerrar} aria-current={pathname.startsWith('/admin') ? 'page' : undefined}>
              Administración
            </Link>
          )}
          {/* Acciones solo visibles dentro del menú móvil */}
          <div className="navbar-mobile-actions">
            {usuario ? (
              <Link to={admin ? '/admin' : '/workspace'} className="btn btn-primary" onClick={cerrar}>
                {admin ? 'Ir al panel' : 'Ir al simulador'}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={cerrar}>
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="btn btn-primary" onClick={cerrar}>
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="navbar-right">
          <ThemeToggle />
          <div className="navbar-actions">
            {usuario ? (
              <Link to={admin ? '/admin' : '/workspace'} className="btn btn-primary">
                {admin ? 'Panel admin' : 'Ir al simulador'}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="btn btn-primary">
                  Crear cuenta
                </Link>
              </>
            )}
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
