import { Link } from 'react-router-dom'

const PILARES = [
  {
    codigo: '01',
    titulo: 'Qué es Build My PC',
    texto:
      'Una plataforma web para diseñar computadoras de escritorio combinando selección de hardware, verificación técnica y vista 3D interactiva.',
  },
  {
    codigo: '02',
    titulo: 'Compatibilidad sin conjeturas',
    texto:
      'Comprueba sockets, equilibrio entre procesador y gráfica, y consumo estimado en Watts antes de invertir en componentes.',
  },
  {
    codigo: '03',
    titulo: 'Adaptado a tu perfil',
    texto:
      'Al registrarte defines si buscas jugar, diseñar o trabajar. El análisis y las métricas finales se ajustan a ese objetivo.',
  },
]

export default function About() {
  return (
    <section id="que-es" className="section section-alt">
      <div className="bmp-wrap">
        <div className="about-head">
          <div>
            <span className="section-eyebrow">Qué es la plataforma</span>
            <h2 className="section-title">De la idea al equipo armado, sin errores de compatibilidad</h2>
          </div>
          <Link to="/informacion" className="btn btn-ghost">
            Ver especificaciones y perfiles
          </Link>
        </div>

        <div className="about-grid">
          {PILARES.map((p) => (
            <article key={p.codigo} className="about-card">
              <span className="about-num" aria-hidden="true">
                {p.codigo}
              </span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </article>
          ))}
        </div>

        <div className="about-bar">
          <div className="about-bar-copy">
            <strong>¿Quieres conocer el detalle completo?</strong>
            <span>
              Revisa qué valida el motor técnico, cómo funciona el flujo y cómo se define cada perfil de usuario.
            </span>
          </div>
          <div className="about-bar-actions">
            <Link to="/informacion" className="btn btn-primary">
              Explorar información
            </Link>
            <Link to="/registro" className="btn btn-ghost">
              Empezar registro
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
