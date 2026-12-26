"""Cliente LLM para el chat (Fase 2).

- Opcional: se activa solo si hay API key configurada.
- Por defecto usa OpenRouter (compatible con OpenAI Chat Completions).
  También funciona con Groq, OpenAI u otro proveedor cambiando
  CHAT_BASE_URL / CHAT_MODEL / CHAT_API_KEY.
- Si no hay config o falla la llamada, el router hace fallback al motor de reglas (Fase 1).
"""

from __future__ import annotations

import logging
import os

import httpx
from dotenv import load_dotenv

# Asegura que .env esté cargado sin depender del orden de imports de la app.
load_dotenv()

logger = logging.getLogger(__name__)

# Configuración por variables de entorno (sin claves en código).
CHAT_API_KEY = os.getenv("CHAT_API_KEY", "").strip()
CHAT_BASE_URL = os.getenv("CHAT_BASE_URL", "https://openrouter.ai/api/v1").strip().rstrip("/")
CHAT_MODEL = os.getenv("CHAT_MODEL", "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free").strip()
# Modelo de respaldo si el principal falla (429/cuota/proveedor caído). Vacío = desactivado.
CHAT_MODEL_FALLBACK = os.getenv("CHAT_MODEL_FALLBACK", "~recursive/flint-latest:free").strip()
CHAT_TIMEOUT = float(os.getenv("CHAT_TIMEOUT", "25"))
CHAT_MAX_TOKENS = int(os.getenv("CHAT_MAX_TOKENS", "500"))
# Desactivar el razonamiento evita que los modelos :free agoten max_tokens antes de responder.
CHAT_INCLUDE_REASONING = os.getenv("CHAT_INCLUDE_REASONING", "false").strip().lower() in ("1", "true", "yes", "si")
# Headers opcionales recomendados por OpenRouter para identificar la app.
CHAT_SITE_URL = os.getenv("CHAT_SITE_URL", "").strip()
CHAT_APP_NAME = os.getenv("CHAT_APP_NAME", "Build My PC").strip()


def ia_disponible() -> bool:
    return bool(CHAT_API_KEY)


def _resumir_componente(c: ComponenteChat | None) -> str:
    if not c:
        return "Ninguno seleccionado."
    specs = c.specs or {}
    pares = ", ".join(f"{k}={v}" for k, v in specs.items() if v is not None)
    precio = f", precio=${c.price} USD" if c.price is not None else ""
    return f"{c.name} ({c.brand or 's/marca'}, categoria={c.category or 'n/a'}{precio}; specs: {pares or 'sin specs'})"


def _resumir_build(build: BuildResumenChat | None) -> str:
    if not build or not build.parts:
        return "Sin armado actual."
    lineas = []
    for cat, comp in (build.parts or {}).items():
        if comp:
            lineas.append(f"- {cat}: {comp.name} ({comp.brand or ''}) ${comp.price or 0} specs={comp.specs}")
        else:
            lineas.append(f"- {cat}: (vacío)")
    lineas.append(f"Total: ${build.totalPrice or 0} USD | Consumo estimado: {build.estimatedWatts or 0} W")
    issues = build.issues or []
    if issues:
        lineas.append("Alertas:")
        for it in issues:
            lineas.append(f"  - [{it.get('level', 'info')}] {it.get('text', '')}")
    else:
        lineas.append("Alertas: ninguna.")
    return "\n".join(lineas)


SISTEMA = """Eres el asistente de ayuda de "Build My PC", un simulador web para armar PCs.
Tu trabajo es ayudar a usuarios (incluidos principiantes) con dudas sobre componentes y compatibilidad.

REGLAS:
- Responde en español, claro y sencillo.
- Usa SOLO la información de CONTEXTO (componente seleccionado y armado) para datos concretos de las piezas. No inventes especificaciones.
- Puedes dar recomendaciones generales (por presupuesto/uso) pero aclara que son orientativas y que la compatibilidad debe verificarse.
- Explica el "por qué" (ej. socket distinto = no encaja físicamente; DDR4 y DDR5 no se mezclan).
- Sé breve (máx. 180 palabras) y usa viñetas cuando ayude.
- Si falta información del armado para responder, dilo y pide el dato.
- No menciones que eres una IA ni hables de políticas internas. No des instrucciones peligrosas.
"""


def _construir_mensajes(
    mensaje: str, componente: ComponenteChat | None, build: BuildResumenChat | None
) -> list[dict[str, str]]:
    contexto = (
        "CONTEXTO DEL USUARIO:\n"
        f"Componente seleccionado:\n{_resumir_componente(componente)}\n\n"
        f"Armado actual:\n{_resumir_build(build)}\n"
    )
    return [
        {"role": "system", "content": SISTEMA},
        {"role": "user", "content": f"{contexto}\nPREGUNTA DEL USUARIO:\n{mensaje}"},
    ]


async def _llamar_modelo(
    client: httpx.AsyncClient,
    url: str,
    headers: dict[str, str],
    mensajes: list[dict[str, str]],
    modelo: str,
) -> str | None:
    payload: dict[str, object] = {
        "model": modelo,
        "messages": mensajes,
        "temperature": 0.3,
        "max_tokens": CHAT_MAX_TOKENS,
    }
    if not CHAT_INCLUDE_REASONING:
        payload["include_reasoning"] = False

    resp = await client.post(url, headers=headers, json=payload)
    if resp.status_code != 200:
        detalle = ""
        try:
            error = (resp.json() or {}).get("error") or {}
            detalle = str(error.get("message") or "")[:200]
        except Exception:
            pass
        logger.warning("Chat IA falló (HTTP %s, modelo=%s): %s", resp.status_code, modelo, detalle)
        return None

    data = resp.json()
    choices = data.get("choices") or []
    if not choices:
        logger.warning("Chat IA devolvió sin choices (modelo=%s)", modelo)
        return None
    content = (choices[0].get("message") or {}).get("content")
    if not isinstance(content, str) or not content.strip():
        logger.warning("Chat IA devolvió contenido vacío (modelo=%s)", modelo)
        return None
    return content.strip()


async def generar_respuesta_ia(
    mensaje: str,
    componente: ComponenteChat | None,
    build: BuildResumenChat | None,
) -> str | None:
    """Devuelve texto de respuesta o None si la IA no está disponible/falla."""
    if not ia_disponible():
        return None

    url = f"{CHAT_BASE_URL}/chat/completions"
    headers = {
        "Authorization": f"Bearer {CHAT_API_KEY}",
        "Content-Type": "application/json",
    }
    if CHAT_SITE_URL:
        headers["HTTP-Referer"] = CHAT_SITE_URL
    if CHAT_APP_NAME:
        headers["X-Title"] = CHAT_APP_NAME

    mensajes = _construir_mensajes(mensaje, componente, build)
    modelos = [m for m in (CHAT_MODEL, CHAT_MODEL_FALLBACK) if m]

    try:
        async with httpx.AsyncClient(timeout=CHAT_TIMEOUT) as client:
            for modelo in modelos:
                texto = await _llamar_modelo(client, url, headers, mensajes, modelo)
                if texto:
                    return texto
        return None
    except Exception as exc:
        logger.warning("Chat IA falló: %s", exc)
        return None
