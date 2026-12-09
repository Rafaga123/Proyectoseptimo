import { Link } from 'react-router-dom'

export default function CtaFinal() {
  return (
    <section className="cta">
      <div className="bmp-wrap cta-inner">
        <h2>Tu próxima PC empieza aquí</h2>
        <div className="cta-side">
          <p>Crea tu cuenta para definir tu perfil de uso o inicia sesión para entrar al simulador.</p>
          <div className="cta-actions">
            <Link to="/registro" className="btn btn-dark btn-lg">
              Crear cuenta
            </Link>
            <Link to="/login" className="cta-login-link">
              Ya tengo cuenta →
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
