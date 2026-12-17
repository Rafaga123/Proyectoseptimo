import { Link } from 'react-router-dom'
import Bench from './bench'

export default function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="bmp-wrap hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow">Simulador 3D · Validación técnica</span>
          <h1>Arma y visualiza tu PC ideal antes de comprar</h1>
          <p className="hero-lead">
            Elige las piezas, mira cómo encajan en 3D y recibe una revisión técnica ajustada a tu
            tipo de uso.
          </p>
          <div className="hero-cta">
            <Link to="/registro" className="btn btn-primary btn-lg">
              Crear cuenta
            </Link>
            <Link to="/login" className="btn btn-ghost btn-lg">
              Iniciar sesión
            </Link>
          </div>
          <p className="hero-more">
            ¿Quieres ver cómo funciona y qué revisa?{' '}
            <Link to="/informacion" className="hero-link">
              Ir a especificaciones →
            </Link>
          </p>
          <p className="hero-hint">
            Cambia una pieza en el simulador de ejemplo y mira cómo reacciona la configuración.
          </p>
        </div>

        <Bench />
      </div>
    </section>
  )
}
