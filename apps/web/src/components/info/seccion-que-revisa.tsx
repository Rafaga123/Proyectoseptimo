const REVISIONES = [
  {
    titulo: 'Compatibilidad física y eléctrica',
    texto:
      'Comprueba que el procesador coincida con el socket de la placa, que la memoria sea del tipo correcto y que la fuente cubra el consumo.',
    ejemplo: 'Socket, tipo de RAM, formato de placa y potencia de la fuente.',
  },
  {
    titulo: 'Equilibrio entre CPU y GPU',
    texto:
      'Detecta combinaciones donde un componente limita claramente al otro y desperdicia rendimiento para el uso previsto.',
    ejemplo: 'Una tarjeta gráfica potente con un procesador que no puede acompañarla.',
  },
  {
    titulo: 'Consumo y margen de la fuente',
    texto:
      'Suma el consumo estimado de los componentes y calcula un margen de seguridad para evitar apagones o sobrecargas.',
    ejemplo: 'Consumo total + 20 % de margen recomendado.',
  },
  {
    titulo: 'Espacio y montaje en 3D',
    texto:
      'Verifica que la tarjeta gráfica, el disipador y los ventiladores entren dentro del gabinete seleccionado.',
    ejemplo: 'Longitud de GPU, altura del disipador y radiadores compatibles.',
  },
]

const TABLA = [
  {
    componente: 'Procesador',
    compara: 'Placa base',
    valida: 'Socket, chipset y generación',
  },
  {
    componente: 'Memoria RAM',
    compara: 'Placa base',
    valida: 'Tipo DDR, ranuras y capacidad máxima',
  },
  {
    componente: 'Tarjeta gráfica',
    compara: 'Gabinete y fuente',
    valida: 'Longitud, conectores y consumo',
  },
  {
    componente: 'Almacenamiento',
    compara: 'Placa base',
    valida: 'Ranuras M.2, SATA y formato',
  },
  {
    componente: 'Refrigeración',
    compara: 'Gabinete y placa',
    valida: 'Altura, anclaje y espacio para radiador',
  },
]

const ALERTAS = [
  { tono: 'ok', texto: 'Compatible' },
  { tono: 'warn', texto: 'Requiere atención' },
  { tono: 'danger', texto: 'Incompatible' },
]

export default function SeccionQueRevisa() {
  return (
    <section className="panel-section" aria-labelledby="que-revisa-title">
      <header className="panel-head">
        <span className="panel-eyebrow">03 · Qué revisa</span>
        <h2 id="que-revisa-title">Cuatro frentes técnicos antes de dar el build por bueno</h2>
        <p className="panel-lead">
          El motor de reglas no se limita a comprobar que las piezas existan. Evalúa la relación
          entre ellas y el contexto de uso que definiste en tu perfil.
        </p>
      </header>

      <div className="checks-grid">
        {REVISIONES.map((revision, indice) => (
          <article key={revision.titulo} className="check-card">
            <span className="check-num" aria-hidden="true">
              {String(indice + 1).padStart(2, '0')}
            </span>
            <h3>{revision.titulo}</h3>
            <p>{revision.texto}</p>
            <p className="check-example">{revision.ejemplo}</p>
          </article>
        ))}
      </div>

      <div className="alert-legend" aria-label="Niveles de alerta del sistema">
        {ALERTAS.map((alerta) => (
          <span key={alerta.tono}>
            <i className={`alert-dot ${alerta.tono}`} aria-hidden="true" />
            {alerta.texto}
          </span>
        ))}
      </div>

      <div className="check-table-wrap">
        <table className="check-table">
          <caption className="check-table-caption">
            Relaciones que se validan con más frecuencia
          </caption>
          <thead>
            <tr>
              <th scope="col">Componente</th>
              <th scope="col">Se compara con</th>
              <th scope="col">Qué se valida</th>
            </tr>
          </thead>
          <tbody>
            {TABLA.map((fila) => (
              <tr key={fila.componente}>
                <td>{fila.componente}</td>
                <td>{fila.compara}</td>
                <td>{fila.valida}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
