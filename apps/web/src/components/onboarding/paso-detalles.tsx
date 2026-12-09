import type {
  DetallesDiseno,
  DetallesGamer,
  DetallesProductividad,
  TipoPerfil,
} from '../../services/profile'

interface GrupoOpcionesProps<T extends string> {
  titulo: string
  ayuda?: string
  valor: T
  opciones: { id: T; nombre: string; detalle?: string }[]
  onChange: (valor: T) => void
}

function GrupoOpciones<T extends string>({
  titulo,
  ayuda,
  valor,
  opciones,
  onChange,
}: GrupoOpcionesProps<T>) {
  return (
    <div className="onb-field">
      <div className="onb-field-head">
        <span className="onb-field-label">{titulo}</span>
        {ayuda && <span className="onb-field-hint">{ayuda}</span>}
      </div>
      <div className="onb-pills" role="radiogroup" aria-label={titulo}>
        {opciones.map((op) => (
          <button
            key={op.id}
            type="button"
            role="radio"
            aria-checked={valor === op.id}
            className="onb-pill"
            onClick={() => onChange(op.id)}
          >
            <span>{op.nombre}</span>
            {op.detalle && <small>{op.detalle}</small>}
          </button>
        ))}
      </div>
    </div>
  )
}

const SOFTWARE_DISENO = [
  'Blender',
  'Premiere Pro',
  'After Effects',
  'AutoCAD / Revit',
  'DaVinci Resolve',
  'Photoshop / Illustrator',
]

interface PasoDetallesProps {
  perfil: TipoPerfil
  gamer: DetallesGamer
  diseno: DetallesDiseno
  productividad: DetallesProductividad
  onGamer: (parcial: Partial<DetallesGamer>) => void
  onDiseno: (parcial: Partial<DetallesDiseno>) => void
  onToggleSoftware: (nombre: string) => void
  onProductividad: (parcial: Partial<DetallesProductividad>) => void
}

export default function PasoDetalles({
  perfil,
  gamer,
  diseno,
  productividad,
  onGamer,
  onDiseno,
  onToggleSoftware,
  onProductividad,
}: PasoDetallesProps) {
  if (perfil === 'gamer') {
    return (
      <div className="onb-step-body">
        <div className="onb-head">
          <span className="onb-badge">Perfil Gamer</span>
          <h1>Ajusta tus objetivos de juego</h1>
          <p>
            Usaremos estas referencias para evaluar si tu combinación de CPU y GPU evita cuellos de
            botella en tu monitor.
          </p>
        </div>

        <div className="onb-fields">
          <GrupoOpciones
            titulo="Resolución objetivo"
            valor={gamer.resolucion}
            onChange={(resolucion) => onGamer({ resolucion })}
            opciones={[
              { id: '1080p', nombre: '1080p', detalle: 'Full HD' },
              { id: '1440p', nombre: '1440p', detalle: 'QHD' },
              { id: '4k', nombre: '4K', detalle: 'UHD' },
            ]}
          />

          <GrupoOpciones
            titulo="Tasa de refresco del monitor"
            valor={gamer.tasaRefresco}
            onChange={(tasaRefresco) => onGamer({ tasaRefresco })}
            opciones={[
              { id: '60hz', nombre: '60 – 75 Hz', detalle: 'Estándar' },
              { id: '144hz', nombre: '144 – 165 Hz', detalle: 'Fluido' },
              { id: '240hz', nombre: '240 Hz+', detalle: 'Competitivo' },
            ]}
          />

          <GrupoOpciones
            titulo="Tipo de juegos principales"
            valor={gamer.tipoJuegos}
            onChange={(tipoJuegos) => onGamer({ tipoJuegos })}
            opciones={[
              { id: 'competitivos', nombre: 'Competitivos / eSports' },
              { id: 'aaa', nombre: 'AAA / Mundo abierto' },
              { id: 'mixto', nombre: 'Mixto' },
            ]}
          />

          <GrupoOpciones
            titulo="¿Qué priorizas?"
            valor={gamer.prioridad}
            onChange={(prioridad) => onGamer({ prioridad })}
            opciones={[
              { id: 'fps', nombre: 'Máximos FPS' },
              { id: 'calidad', nombre: 'Calidad gráfica' },
              { id: 'equilibrio', nombre: 'Equilibrio' },
            ]}
          />
        </div>
      </div>
    )
  }

  if (perfil === 'diseno') {
    return (
      <div className="onb-step-body">
        <div className="onb-head">
          <span className="onb-badge">Diseño y renderizado</span>
          <h1>Cuéntanos qué herramientas usas</h1>
          <p>
            Cada suite creativa aprovecha distinto la memoria VRAM, los núcleos del procesador y la
            RAM del sistema.
          </p>
        </div>

        <div className="onb-fields">
          <div className="onb-field">
            <div className="onb-field-head">
              <span className="onb-field-label">Software principal</span>
              <span className="onb-field-hint">Puedes elegir varios</span>
            </div>
            <div className="onb-pills" role="group" aria-label="Software principal">
              {SOFTWARE_DISENO.map((sw) => {
                const activo = diseno.software.includes(sw)
                return (
                  <button
                    key={sw}
                    type="button"
                    aria-pressed={activo}
                    className="onb-pill"
                    onClick={() => onToggleSoftware(sw)}
                  >
                    <span>{sw}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <GrupoOpciones
            titulo="Flujo de trabajo predominante"
            valor={diseno.tipoTrabajo}
            onChange={(tipoTrabajo) => onDiseno({ tipoTrabajo })}
            opciones={[
              { id: '3d-render', nombre: 'Modelado y render 3D' },
              { id: 'edicion-video', nombre: 'Edición de video / color' },
              { id: 'cad-arquitectura', nombre: 'CAD y arquitectura' },
              { id: 'diseno-grafico', nombre: 'Diseño gráfico / 2D' },
            ]}
          />

          <GrupoOpciones
            titulo="Recurso prioritario"
            valor={diseno.prioridad}
            onChange={(prioridad) => onDiseno({ prioridad })}
            opciones={[
              { id: 'gpu', nombre: 'Aceleración GPU y VRAM' },
              { id: 'cpu', nombre: 'Núcleos de procesador' },
              { id: 'ram', nombre: 'Capacidad de RAM' },
            ]}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="onb-step-body">
      <div className="onb-head">
        <span className="onb-badge">Productividad</span>
        <h1>Define tu rutina de trabajo</h1>
        <p>
          Con estos datos priorizamos estabilidad, capacidad multitarea y una inversión equilibrada
          sin sobredimensionar piezas.
        </p>
      </div>

      <div className="onb-fields">
        <GrupoOpciones
          titulo="Uso principal del equipo"
          valor={productividad.usoPrincipal}
          onChange={(usoPrincipal) => onProductividad({ usoPrincipal })}
          opciones={[
            { id: 'ofimatica', nombre: 'Ofimática y navegación' },
            { id: 'programacion', nombre: 'Programación y desarrollo' },
            { id: 'analisis-datos', nombre: 'Análisis de datos' },
            { id: 'multitarea', nombre: 'Multitarea intensiva' },
          ]}
        />

        <GrupoOpciones
          titulo="¿Qué valoras más en el día a día?"
          valor={productividad.prioridad}
          onChange={(prioridad) => onProductividad({ prioridad })}
          opciones={[
            { id: 'velocidad', nombre: 'Respuesta rápida' },
            { id: 'silencio-consumo', nombre: 'Silencio y bajo consumo' },
            { id: 'ahorro', nombre: 'Máximo ahorro' },
          ]}
        />

        <GrupoOpciones
          titulo="Formato de gabinete preferido"
          valor={productividad.formatoEquipo}
          onChange={(formatoEquipo) => onProductividad({ formatoEquipo })}
          opciones={[
            { id: 'compacto', nombre: 'Compacto', detalle: 'Micro-ATX / ITX' },
            { id: 'torre-estandar', nombre: 'Torre estándar', detalle: 'ATX' },
          ]}
        />
      </div>
    </div>
  )
}
