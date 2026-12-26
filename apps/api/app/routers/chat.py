"""Router del chat de ayuda (Fase 1 + Fase 2).

- Fase 2 (IA): si hay CHAT_API_KEY configurada, intenta responder con LLM.
- Fase 1 (reglas): si no hay IA, falla o no está configurada, responde con el motor local.
  Siempre hay respuesta útil (fallback garantizado).
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.deps import obtener_usuario_actual
from app.database import get_db
from app.models import ChatMensaje, Usuario
from app.schemas.chat import RespuestaChat, SolicitudChat
from app.services.chat_ai import generar_respuesta_ia, ia_disponible
from app.services.chat_engine import generar_respuesta

router = APIRouter(prefix="/chat", tags=["Chat"])

# Límites anti-abuso (por cuenta). Ajustables.
LIMITE_MENSAJES_DIA = 40
LIMITE_MENSAJES_MINUTO = 6


def _obtener_ip(request: Request) -> str | None:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()[:45] or None
    if request.client and request.client.host:
        return request.client.host[:45]
    return None


@router.get("/estado")
def estado_chat(usuario: Usuario = Depends(obtener_usuario_actual), db: Session = Depends(get_db)):
    desde = datetime.utcnow() - timedelta(days=1)
    usados = db.scalar(
        select(func.count(ChatMensaje.id)).where(
            ChatMensaje.usuario_id == usuario.id,
            ChatMensaje.rol == "usuario",
            ChatMensaje.creado_en >= desde,
        )
    ) or 0
    restante = max(0, LIMITE_MENSAJES_DIA - usados)
    return {
        "limite_diario": LIMITE_MENSAJES_DIA,
        "usados_hoy": usados,
        "restante": restante,
        "ia_activa": ia_disponible(),
    }


@router.post("/mensaje", response_model=RespuestaChat)
async def enviar_mensaje(
    datos: SolicitudChat,
    request: Request,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    ahora = datetime.utcnow()
    desde_dia = ahora - timedelta(days=1)
    desde_minuto = ahora - timedelta(minutes=1)

    usados_dia = db.scalar(
        select(func.count(ChatMensaje.id)).where(
            ChatMensaje.usuario_id == usuario.id,
            ChatMensaje.rol == "usuario",
            ChatMensaje.creado_en >= desde_dia,
        )
    ) or 0
    if usados_dia >= LIMITE_MENSAJES_DIA:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Llegaste al límite diario de mensajes del chat. Vuelve mañana o continúa consultando las especificaciones del catálogo.",
        )

    usados_minuto = db.scalar(
        select(func.count(ChatMensaje.id)).where(
            ChatMensaje.usuario_id == usuario.id,
            ChatMensaje.rol == "usuario",
            ChatMensaje.creado_en >= desde_minuto,
        )
    ) or 0
    if usados_minuto >= LIMITE_MENSAJES_MINUTO:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Estás enviando mensajes muy rápido. Espera un momento e inténtalo de nuevo.",
        )

    ip = _obtener_ip(request)
    mensaje_usuario = datos.mensaje.strip()

    # Fase 2: intentar IA; si no hay o falla, Fase 1 (reglas) como fallback.
    fuente = "reglas"
    respuesta_texto = await generar_respuesta_ia(mensaje_usuario, datos.componente, datos.build)
    sugerencias: list[str] = []
    if respuesta_texto:
        fuente = "ia"
        # sugerencias útiles según contexto
        if datos.componente:
            sugerencias = ["¿Es compatible con mi armado?", "¿Qué significa el TDP?", "Recomiéndame por presupuesto"]
        else:
            sugerencias = ["¿Qué es el socket?", "¿Mi armado es compatible?", "Recomiéndame por $800 USD"]
    else:
        respuesta_texto, sugerencias = generar_respuesta(datos)

    db.add(ChatMensaje(usuario_id=usuario.id, rol="usuario", contenido=mensaje_usuario, ip_origen=ip))
    db.add(ChatMensaje(usuario_id=usuario.id, rol="asistente", contenido=respuesta_texto, ip_origen=ip))
    db.commit()

    restante = max(0, LIMITE_MENSAJES_DIA - (usados_dia + 1))
    return RespuestaChat(respuesta=respuesta_texto, sugerencias=sugerencias, limite_restante=restante, fuente=fuente)
