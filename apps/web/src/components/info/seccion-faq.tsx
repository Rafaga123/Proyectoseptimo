const PREGUNTAS = [
  {
    pregunta: '¿Cómo se define mi tipo de usuario?',
    respuesta:
      'Al crear tu cuenta accedes a un cuestionario de tres pasos. Primero eliges si usarás la PC para jugar, diseñar o trabajar; después respondes preguntas específicas de ese perfil; al final indicas presupuesto y experiencia.',
  },
  {
    pregunta: '¿Qué pasa si todavía no sé qué detalles elegir?',
    respuesta:
      'Puedes seleccionar “Prefiero definirlo después” y entrar directamente al simulador. El perfil se puede completar más adelante sin bloquear el uso de la herramienta.',
  },
  {
    pregunta: '¿Por qué cambian los resultados según el perfil?',
    respuesta:
      'Cada uso prioriza cosas distintas. Un perfil Gamer pesa más el equilibrio GPU/CPU y los FPS; Diseño y renderizado prioriza VRAM, núcleos y memoria; Productividad busca fluidez, bajo consumo y aprovechamiento del presupuesto.',
  },
  {
    pregunta: '¿Necesito experiencia previa armando computadoras?',
    respuesta:
      'No. El cuestionario contempla tu nivel de experiencia y las alertas explican qué ocurre cuando una pieza no encaja. La idea es que puedas aprender mientras armas el equipo.',
  },
  {
    pregunta: '¿Puedo cambiar mi perfil después de guardarlo?',
    respuesta:
      'Sí. El perfil queda guardado en el navegador y puede volver a editarse desde el cuestionario. En una versión conectada al backend, quedará asociado a tu cuenta.',
  },
  {
    pregunta: '¿Build My PC compra o vende componentes?',
    respuesta:
      'No. Es una herramienta de simulación y validación técnica. No procesa compras ni recomienda tiendas; su función es ayudarte a decidir mejor antes de comprar.',
  },
]

export default function SeccionFaq() {
  return (
    <section className="panel-section" aria-labelledby="faq-title">
      <header className="panel-head">
        <span className="panel-eyebrow">05 · Preguntas frecuentes</span>
        <h2 id="faq-title">Dudas sobre el funcionamiento y los perfiles</h2>
        <p className="panel-lead">
          Las respuestas rápidas a lo que más suele preguntarse antes de empezar a armar un equipo.
        </p>
      </header>

      <div className="faq-list">
        {PREGUNTAS.map((item, indice) => (
          <details key={item.pregunta} className="faq-item" open={indice === 0}>
            <summary>{item.pregunta}</summary>
            <p>{item.respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
