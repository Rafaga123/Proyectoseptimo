const PASOS = [
  {
    titulo: 'Define tu perfil de uso',
    texto:
      'Al crear la cuenta respondes un cuestionario corto: si vas a jugar, diseñar o trabajar. También indicas presupuesto y experiencia para calibrar las recomendaciones.',
    haces: 'Eliges un rol y respondes preguntas específicas.',
    obtienes: 'Un perfil que define qué métricas pesan más en el reporte.',
  },
  {
    titulo: 'Arma tu PC en 3D',
    texto:
      'Seleccionas las piezas desde el simulador y las ves colocarse dentro del equipo. La compatibilidad se revisa mientras avanzas.',
    haces: 'Cambias procesador, gráfica, memoria o fuente.',
    obtienes: 'Un build visual con alertas inmediatas si algo no encaja.',
  },
  {
    titulo: 'Revisa el reporte',
    texto:
      'Al terminar, el motor de reglas resume compatibilidad, consumo estimado, equilibrio entre componentes y rendimiento esperado.',
    haces: 'Lees las alertas y ajustas las piezas necesarias.',
    obtienes: 'Una configuración más segura antes de comprar.',
  },
]

const FLUJO = ['Registro', 'Perfil', 'Simulador', 'Reporte']

export default function SeccionComoFunciona() {
  return (
    <section className="panel-section" aria-labelledby="como-funciona-title">
      <header className="panel-head">
        <span className="panel-eyebrow">02 · Cómo funciona</span>
        <h2 id="como-funciona-title">Un recorrido guiado en tres fases</h2>
        <p className="panel-lead">
          El flujo está pensado para que no tengas que conocer de antemano todas las reglas de
          compatibilidad. Tú eliges las piezas; el sistema revisa el conjunto.
        </p>
      </header>

      <div className="flow-strip" aria-label="Flujo general de Build My PC">
        {FLUJO.map((paso, indice) => (
          <span key={paso} className="flow-strip-item">
            <b>{String(indice + 1).padStart(2, '0')}</b>
            {paso}
            {indice < FLUJO.length - 1 && (
              <i aria-hidden="true">→</i>
            )}
          </span>
        ))}
      </div>

      <ol className="flow-list">
        {PASOS.map((paso, indice) => (
          <li key={paso.titulo} className="flow-item">
            <span className="flow-num" aria-hidden="true">
              {String(indice + 1).padStart(2, '0')}
            </span>
            <div className="flow-item-body">
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
              <dl className="flow-meta">
                <div>
                  <dt>Qué haces</dt>
                  <dd>{paso.haces}</dd>
                </div>
                <div>
                  <dt>Qué obtienes</dt>
                  <dd>{paso.obtienes}</dd>
                </div>
              </dl>
            </div>
          </li>
        ))}
      </ol>

      <div className="panel-note">
        <strong>El perfil no es obligatorio para entrar</strong>
        <p>
          Si todavía no sabes qué detalles elegir, puedes seleccionar “Prefiero definirlo después” y
          entrar directamente al simulador. El perfil podrá completarse más adelante.
        </p>
      </div>
    </section>
  )
}
