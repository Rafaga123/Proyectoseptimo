const USOS = [
  {
    titulo: 'Comprobar que las piezas encajan',
    texto:
      'Antes de comprar, el sistema revisa socket del procesador, tipo de memoria, formato de placa y espacio disponible en el gabinete.',
    ejemplo: 'Ejemplo: un procesador AM5 no puede montarse en una placa base LGA1700.',
  },
  {
    titulo: 'Detectar cuellos de botella',
    texto:
      'Evalúa si el procesador y la tarjeta gráfica están equilibrados para el nivel de exigencia de tu perfil.',
    ejemplo: 'Ejemplo: una GPU de gama alta con un procesador básico pierde rendimiento real.',
  },
  {
    titulo: 'Calcular el consumo eléctrico',
    texto:
      'Suma los Watts estimados de todos los componentes y comprueba que la fuente de poder tenga margen suficiente.',
    ejemplo: 'Ejemplo: un build de 480 W debería usar una fuente de al menos 600 W.',
  },
  {
    titulo: 'Visualizar el ensamblado',
    texto:
      'Cada componente se representa en el simulador 3D para que veas cómo queda el equipo antes de armarlo físicamente.',
    ejemplo: 'Ejemplo: comprobar la longitud de la GPU dentro del gabinete.',
  },
]

const ANTES = [
  'Listas de piezas copiadas de foros sin contexto.',
  'Dudas sobre socket, RAM o potencia de la fuente.',
  'Compras condicionadas por recomendaciones sueltas.',
]

const DESPUES = [
  'Una configuración validada pieza por pieza.',
  'Alertas claras de incompatibilidad y consumo.',
  'Un reporte ajustado a tu perfil de uso.',
]

export default function SeccionParaQueSirve() {
  return (
    <section className="panel-section" aria-labelledby="para-que-sirve-title">
      <header className="panel-head">
        <span className="panel-eyebrow">01 · Para qué sirve</span>
        <h2 id="para-que-sirve-title">Menos dudas antes de comprar, más claridad al armar</h2>
        <p className="panel-lead">
          Build My PC no es solo un catálogo de componentes. Es una herramienta para comprobar que
          tu selección tiene sentido técnico y que responde al uso real que le vas a dar al equipo.
        </p>
      </header>

      <div className="use-list">
        {USOS.map((uso, indice) => (
          <article key={uso.titulo} className="use-item">
            <span className="use-item-num" aria-hidden="true">
              {String(indice + 1).padStart(2, '0')}
            </span>
            <div>
              <h3>{uso.titulo}</h3>
              <p>{uso.texto}</p>
              <p className="use-item-example">{uso.ejemplo}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="compare-grid">
        <article className="compare-card compare-before">
          <span>Sin una validación</span>
          <ul>
            {ANTES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="compare-card compare-after">
          <span>Con Build My PC</span>
          <ul>
            {DESPUES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <div className="panel-note">
        <strong>En una frase</strong>
        <p>
          Build My PC te ayuda a pasar de una lista de piezas a una configuración coherente,
          compatible y pensada para tu forma de usar la computadora.
        </p>
      </div>
    </section>
  )
}
