import { useEffect, useMemo, useRef, useState } from "react";
import type { BuildState, PcComponent } from "../../data/ModelsCatalog";
import { enviarMensajeChat, obtenerEstadoChat, type MensajeChat } from "../../services/chat";
import { obtenerUsuarioActual } from "../../services/auth";

interface Props {
  build: BuildState;
  componenteActivo?: PcComponent | null;
  catalogoAbierto?: boolean;
}

function crearId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const MENSAJE_BIENVENIDA: MensajeChat = {
  id: "bienvenida",
  rol: "asistente",
  contenido:
    "Hola, soy el asistente de Build My PC. Puedo explicarte componentes, compatibilidad y ayudarte según tu presupuesto. ¿Qué quieres saber?",
};

const SUGERENCIAS_INICIALES = [
  "¿Qué es el socket?",
  "Explícame el componente seleccionado",
  "¿Mi armado es compatible?",
  "¿Qué me conviene con $800 USD?",
];

export default function ChatWidget({ build, componenteActivo, catalogoAbierto = false }: Props) {
  const usuario = obtenerUsuarioActual();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<MensajeChat[]>([MENSAJE_BIENVENIDA]);
  const [entrada, setEntrada] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [sugerencias, setSugerencias] = useState<string[]>(SUGERENCIAS_INICIALES);
  const [limiteRestante, setLimiteRestante] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [fuenteIa, setFuenteIa] = useState<boolean | null>(null);
  const listaRef = useRef<HTMLDivElement | null>(null);

  const puedeUsarChat = Boolean(usuario);

  useEffect(() => {
    if (!abierto || !puedeUsarChat) return;
    obtenerEstadoChat()
      .then((e) => {
        setLimiteRestante(e.restante);
        setFuenteIa(e.ia_activa ?? null);
      })
      .catch(() => {
        /* silencioso: el estado se actualizará al enviar */
      });
  }, [abierto, puedeUsarChat]);

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, abierto, enviando]);

  const contextoLabel = useMemo(() => {
    if (componenteActivo) return `Contexto: ${componenteActivo.name}`;
    const n = Object.values(build).filter(Boolean).length;
    return n > 0 ? `Contexto: tu armado (${n} piezas)` : "Contexto: simulador";
  }, [build, componenteActivo]);

  async function enviar(texto?: string) {
    const contenido = (texto ?? entrada).trim();
    if (!contenido || enviando) return;
    if (!usuario) {
      setError("Inicia sesión para usar el chat de ayuda.");
      return;
    }
    setError("");
    setEntrada("");

    const msgUsuario: MensajeChat = { id: crearId(), rol: "usuario", contenido };
    setMensajes((prev) => [...prev, msgUsuario]);
    setEnviando(true);

    try {
      const r = await enviarMensajeChat({
        mensaje: contenido,
        componente: componenteActivo ?? null,
        build,
      });
      const msgAsistente: MensajeChat = { id: crearId(), rol: "asistente", contenido: r.respuesta };
      setMensajes((prev) => [...prev, msgAsistente]);
      if (r.sugerencias?.length) setSugerencias(r.sugerencias);
      if (typeof r.limite_restante === "number") setLimiteRestante(r.limite_restante);
      if (r.fuente === "ia") setFuenteIa(true);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : "No se pudo enviar el mensaje.";
      setError(mensaje);
      setMensajes((prev) => [
        ...prev,
        { id: crearId(), rol: "asistente", contenido: `No pude responder ahora. ${mensaje}` },
      ]);
    } finally {
      setEnviando(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void enviar();
  }

  return (
    <div className={`chat-widget ${catalogoAbierto ? "catalogo-abierto" : ""}`} aria-live="polite">
      {abierto && (
        <section className="chat-panel" aria-label="Asistente de ayuda">
          <header className="chat-header">
            <div>
              <strong>Asistente de armado</strong>
              <p>{contextoLabel}</p>
            </div>
            <button type="button" className="chat-icon-btn" onClick={() => setAbierto(false)} aria-label="Cerrar chat">
              ×
            </button>
          </header>

          {!puedeUsarChat ? (
            <div className="chat-login-aviso">
              <p>Para usar el chat de ayuda necesitas iniciar sesión.</p>
              <a className="btn btn-primary" href="/login">Iniciar sesión</a>
            </div>
          ) : (
            <>
              <div className="chat-mensajes" ref={listaRef}>
                {mensajes.map((m) => (
                  <div key={m.id} className={`chat-msg chat-msg-${m.rol}`}>
                    <div className="chat-burbuja">
                      <MensajeContenido texto={m.contenido} />
                    </div>
                  </div>
                ))}
                {enviando && (
                  <div className="chat-msg chat-msg-asistente">
                    <div className="chat-burbuja chat-escribiendo">Escribiendo...</div>
                  </div>
                )}
              </div>

              {error && <div className="chat-error" role="alert">{error}</div>}

              <div className="chat-sugerencias">
                {sugerencias.slice(0, 4).map((s) => (
                  <button key={s} type="button" className="chat-sugerencia" onClick={() => void enviar(s)} disabled={enviando}>
                    {s}
                  </button>
                ))}
              </div>

              <form className="chat-input-row" onSubmit={onSubmit}>
                <input
                  className="chat-input"
                  type="text"
                  placeholder="Escribe tu duda..."
                  value={entrada}
                  onChange={(e) => setEntrada(e.target.value)}
                  maxLength={800}
                  disabled={enviando}
                  aria-label="Mensaje para el asistente"
                />
                <button type="submit" className="chat-enviar" disabled={enviando || !entrada.trim()} aria-label="Enviar">
                  ➤
                </button>
              </form>
              <div className="chat-footer-info">
                <span>{limiteRestante !== null ? `Te quedan ${limiteRestante} mensajes hoy` : "Asistente de ayuda"}</span>
                <span className="chat-disclaimer">
                  {fuenteIa ? "Asistente con IA · respuestas orientativas" : "Respuestas basadas en el catálogo del simulador."}
                </span>
              </div>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        className={`chat-fab ${abierto ? "abierto" : ""}`}
        onClick={() => setAbierto((v) => !v)}
        aria-label={abierto ? "Cerrar asistente" : "Abrir asistente de ayuda"}
        aria-expanded={abierto}
      >
        {abierto ? "×" : "?"}
        {!abierto && <span className="chat-fab-text">Ayuda</span>}
      </button>
    </div>
  );
}

function MensajeContenido({ texto }: { texto: string }) {
  // Render simple: respeta saltos de línea y **negritas** básicas.
  const bloques = texto.split(/\n/);
  return (
    <>
      {bloques.map((linea, i) => (
        <p key={i} className="chat-linea">
          {renderInline(linea)}
        </p>
      ))}
    </>
  );
}

function renderInline(texto: string) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g);
  return partes.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    return <span key={i}>{p}</span>;
  });
}
