import { Link } from 'react-router-dom'
import Logo from '../shared/logo'

const ANIO = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer">
      <div className="bmp-wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo size={24} />
            <p>
              Configurador 3D de PC y validación técnica de compatibilidad según tu perfil de uso.
            </p>
          </div>

          <div className="footer-col">
            <h3>Plataforma</h3>
            <ul>
              <li>
                <Link to="/#inicio">Inicio</Link>
              </li>
              <li>
                <Link to="/#que-es">Qué es</Link>
              </li>
              <li>
                <Link to="/informacion">Información</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {ANIO} Build My PC</p>
          <Link to="/informacion">Especificaciones y perfiles</Link>
        </div>
      </div>
    </footer>
  )
}
