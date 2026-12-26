"""Motor de respuestas del chat (Fase 1: reglas + base de conocimiento, sin IA externa)."""

from __future__ import annotations

import re
import unicodedata
from typing import Any

from app.schemas.chat import BuildResumenChat, ComponenteChat, SolicitudChat


def _norm(texto: str) -> str:
    texto = texto.lower().strip()
    texto = unicodedata.normalize("NFD", texto)
    texto = "".join(c for c in texto if unicodedata.category(c) != "Mn")
    texto = re.sub(r"[^a-z0-9\s\.\$\-]", " ", texto)
    texto = re.sub(r"\s+", " ", texto).strip()
    return texto


def _contiene(texto: str, *palabras: str) -> bool:
    return any(p in texto for p in palabras)


# ---------------- Base de conocimiento (glosario/FAQ) ----------------

GLOSARIO: list[dict[str, Any]] = [
    {
        "keys": ["socket", "soket", "zocalo"],
        "titulo": "Socket (zócalo)",
        "respuesta": (
            "El **socket** es el tipo de conector donde se instala el procesador en la placa base. "
            "Para que sean compatibles, el socket del CPU y el de la placa deben ser **exactamente iguales** "
            "(ej. AM5 con AM5, LGA1700 con LGA1700). Si no coinciden, el procesador no encaja físicamente."
        ),
    },
    {
        "keys": ["tdp", "consumo", "watts", "vatio"],
        "titulo": "TDP / consumo",
        "respuesta": (
            "El **TDP** (en watts) indica el calor/consumo de referencia de un componente (sobre todo CPU/GPU). "
            "Sirve para estimar cuánta energía necesita tu PC y qué fuente de poder conviene. "
            "Como regla práctica, la fuente debe tener margen (no ir al 100%); por ejemplo, dejar ~20-30% libre."
        ),
    },
    {
        "keys": ["ram", "memoria ram", "ddr4", "ddr5"],
        "titulo": "Memoria RAM (DDR4/DDR5)",
        "respuesta": (
            "La **RAM** es la memoria de trabajo del equipo. Más GB ayudan a multitarea y programas pesados. "
            "El tipo importa: **DDR4 y DDR5 no son compatibles entre sí**; la placa base acepta solo el tipo para el que fue diseñada. "
            "Para uso general 16 GB está bien; para gaming moderno 16-32 GB; para diseño/render 32 GB o más."
        ),
    },
    {
        "keys": ["gpu", "grafica", "tarjeta de video", "vram"],
        "titulo": "GPU / tarjeta gráfica",
        "respuesta": (
            "La **GPU** (tarjeta gráfica) procesa gráficos y es clave para juegos y 3D. "
            "La **VRAM** es la memoria de la GPU: más VRAM ayuda en resoluciones altas y texturas pesadas. "
            "Si el CPU no tiene gráficos integrados, necesitas una GPU sí o sí para tener video."
        ),
    },
    {
        "keys": ["cpu", "procesador", "nucleos", "hilos"],
        "titulo": "CPU / procesador",
        "respuesta": (
            "El **CPU** es el procesador, el \"cerebro\" del equipo. "
            "Los **núcleos** permiten hacer varias tareas en paralelo y los **hilos** ayudan a manejar más procesos. "
            "Más GHz (frecuencia) suele mejorar respuesta en tareas ligeras/juegos; más núcleos ayudan en render, compilación y multitarea."
        ),
    },
    {
        "keys": ["fuente", "psu", "poder"],
        "titulo": "Fuente de poder (PSU)",
        "respuesta": (
            "La **fuente (PSU)** alimenta todos los componentes. Debe tener capacidad suficiente para el consumo total "
            "y un margen de seguridad. Si se queda corta, el equipo puede reiniciarse o inestabilizarse. "
            "También importa la certificación de eficiencia (80+ Bronze/Gold, etc.)."
        ),
    },
    {
        "keys": ["placa", "motherboard", "tarjeta madre"],
        "titulo": "Placa base (motherboard)",
        "respuesta": (
            "La **placa base** conecta todos los componentes. Define qué socket de CPU acepta, qué tipo de RAM (DDR4/DDR5), "
            "el tamaño (form factor como ATX/mATX) y las ranuras disponibles. Es el punto central de compatibilidad."
        ),
    },
    {
        "keys": ["bottleneck", "cuello de botella"],
        "titulo": "Cuello de botella",
        "respuesta": (
            "Un **cuello de botella** ocurre cuando un componente limita al otro (por ejemplo, una GPU muy potente con un CPU muy débil). "
            "No siempre es grave, pero conviene buscar un balance según el uso (juegos, diseño, oficina)."
        ),
    },
    {
        "keys": ["nvme", "ssd", "almacenamiento", "disco", "m2"],
        "titulo": "Almacenamiento (SSD/NVMe)",
        "respuesta": (
            "El **almacenamiento** guarda tu sistema y archivos. Un **SSD** (especialmente NVMe M.2) es mucho más rápido que un disco duro. "
            "Para una PC moderna se recomienda al menos 1 TB SSD para sistema y programas."
        ),
    },
    {
        "keys": ["compatibilidad", "compatible"],
        "titulo": "Compatibilidad",
        "respuesta": (
            "La compatibilidad significa que las piezas pueden funcionar juntas. Lo más importante: "
            "socket CPU↔placa, tipo de RAM (DDR4/DDR5)↔placa, tamaño de GPU↔gabinete, y potencia de la fuente vs consumo total."
        ),
    },
    {
        "keys": ["gabinete", "case", "form factor", "atx"],
        "titulo": "Gabinete / formato",
        "respuesta": (
            "El **gabinete** debe tener espacio para la placa base (ATX/mATX/ITX) y para la longitud de la GPU. "
            "También influye en el flujo de aire y la refrigeración."
        ),
    },
    {
        "keys": ["refrigeracion", "cooler", "disipador", "aio", "aire"],
        "titulo": "Refrigeración",
        "respuesta": (
            "El **cooler** mantiene el CPU a buena temperatura. Hay de aire (torre) y líquidos (AIO). "
            "Debes elegir uno que soporte el TDP de tu procesador; CPUs potentes necesitan mejor refrigeración."
        ),
    },
]


def _buscar_glosario(texto: str) -> str | None:
    for item in GLOSARIO:
        if any(k in texto for k in item["keys"]):
            return f"{item['respuesta']}"
    return None


# ---------------- Utilidades de formato ----------------

CATEGORIAS_NOMBRE = {
    "cpu": "Procesador (CPU)",
    "gpu": "Tarjeta gráfica (GPU)",
    "motherboard": "Placa base",
    "ram": "Memoria RAM",
    "storage": "Almacenamiento",
    "psu": "Fuente de poder",
    "cooler": "Refrigeración",
    "case": "Gabinete",
}


def _fmt_specs(comp: ComponenteChat) -> str:
    s = comp.specs or {}
    lineas = [f"**{comp.name}**" + (f" ({comp.brand})" if comp.brand else "")]
    if comp.category:
        lineas.append(f"- Tipo: {CATEGORIAS_NOMBRE.get(comp.category, comp.category)}")
    if comp.price is not None:
        lineas.append(f"- Precio: ${comp.price:,.0f} USD")
    etiquetas = [
        ("socket", "Socket"),
        ("memoryType", "Tipo de memoria"),
        ("formFactor", "Formato"),
        ("tdpWatts", "TDP/consumo"),
        ("wattage", "Potencia"),
        ("cores", "Núcleos"),
        ("threads", "Hilos"),
        ("boostGhz", "Frecuencia boost (GHz)"),
        ("vramGb", "VRAM (GB)"),
        ("ramGb", "Capacidad RAM (GB)"),
        ("ramSticks", "Módulos"),
        ("storageGb", "Capacidad (GB)"),
        ("lengthMm", "Longitud (mm)"),
        ("maxGpuLengthMm", "Máx. largo GPU (mm)"),
        ("hasIntegratedGraphics", "Gráficos integrados"),
        ("gamingScore", "Puntaje gaming"),
        ("workstationScore", "Puntaje trabajo"),
    ]
    for key, label in etiquetas:
        if key in s and s[key] is not None:
            val = s[key]
            if key == "tdpWatts":
                val = f"{val} W"
            elif key == "wattage":
                val = f"{val} W"
            elif key == "storageGb":
                val = f"{val} GB"
            elif key == "hasIntegratedGraphics":
                val = "Sí" if val else "No"
            lineas.append(f"- {label}: {val}")
    return "\n".join(lineas)


def _explicar_campo(texto: str, comp: ComponenteChat | None) -> str | None:
    """Explica un campo de spec en contexto del componente."""
    if not comp:
        return None
    s = comp.specs or {}
    nombre = comp.name
    if _contiene(texto, "socket") and s.get("socket"):
        return (
            f"El **socket** de {nombre} es **{s['socket']}**. "
            f"Eso significa que solo es compatible con placas base que tengan socket {s['socket']}."
        )
    if _contiene(texto, "tdp", "consumo", "watts") and s.get("tdpWatts"):
        return (
            f"El **TDP** de {nombre} es **{s['tdpWatts']} W**. Es el consumo/calor de referencia; "
            "debes considerar este valor al elegir la fuente y la refrigeración."
        )
    if _contiene(texto, "vram") and s.get("vramGb"):
        return (
            f"La **VRAM** de {nombre} es **{s['vramGb']} GB**. Es la memoria dedicada de la gráfica; "
            "más VRAM ayuda en juegos a alta resolución y en trabajo 3D."
        )
    if _contiene(texto, "nucleos", "cores") and s.get("cores"):
        return (
            f"{nombre} tiene **{s['cores']} núcleos** y **{s.get('threads', '?')} hilos**. "
            "Más núcleos/hilos mejoran multitarea, render y compilación."
        )
    if _contiene(texto, "ram", "ddr", "memoria") and s.get("memoryType"):
        return (
            f"{nombre} usa memoria **{s['memoryType']}**. "
            f"Debes combinarlo con componentes compatibles con {s['memoryType']} (no se mezcla DDR4 con DDR5)."
        )
    return None


# ---------------- Lógica por intención ----------------

def _responder_compatibilidad(texto: str, build: BuildResumenChat | None) -> str | None:
    if not _contiene(texto, "compatib", "compatible", "encaja", "sirve con", "funciona con", "por que no", "porque no", "no va"):
        if not (_contiene(texto, "socket") and _contiene(texto, "placa", "motherboard")):
            return None

    if not build or not build.parts:
        return (
            "Para revisar compatibilidad necesito ver tu armado actual. "
            "Arma tu PC en el simulador (elige CPU, placa, RAM, etc.) y vuelve a preguntarme; "
            "también puedo explicarte reglas generales: socket CPU↔placa debe coincidir, "
            "DDR4/DDR5 no se mezclan, la GPU debe caber en el gabinete y la fuente debe cubrir el consumo."
        )

    parts = build.parts
    cpu = parts.get("cpu")
    mb = parts.get("motherboard")
    ram = parts.get("ram")
    gpu = parts.get("gpu")
    case = parts.get("case")
    psu = parts.get("psu")

    hallazgos: list[str] = []

    if cpu and mb:
        s_cpu = (cpu.specs or {}).get("socket")
        s_mb = (mb.specs or {}).get("socket")
        if s_cpu and s_mb:
            if s_cpu == s_mb:
                hallazgos.append(f"✅ CPU ({cpu.name}, socket {s_cpu}) y placa ({mb.name}, socket {s_mb}) **sí son compatibles**.")
            else:
                hallazgos.append(
                    f"❌ CPU ({cpu.name}) usa socket **{s_cpu}**, pero la placa ({mb.name}) usa socket **{s_mb}**. "
                    "No son compatibles: necesitas una placa con socket " + str(s_cpu) + " o un CPU con socket " + str(s_mb) + "."
                )
    if ram and mb:
        t_ram = (ram.specs or {}).get("memoryType")
        t_mb = (mb.specs or {}).get("memoryType")
        if t_ram and t_mb:
            if t_ram == t_mb:
                hallazgos.append(f"✅ RAM ({t_ram}) y placa ({t_mb}) **sí son compatibles**.")
            else:
                hallazgos.append(
                    f"❌ La RAM es **{t_ram}** pero la placa acepta **{t_mb}**. DDR4 y DDR5 no son intercambiables."
                )
    if gpu and case:
        l_gpu = (gpu.specs or {}).get("lengthMm")
        l_case = (case.specs or {}).get("maxGpuLengthMm")
        if l_gpu and l_case:
            if l_gpu <= l_case:
                hallazgos.append(f"✅ La GPU ({l_gpu} mm) cabe en el gabinete (máx. {l_case} mm).")
            else:
                hallazgos.append(f"❌ La GPU mide {l_gpu} mm y el gabinete soporta hasta {l_case} mm; no cabe.")

    if psu and build.estimatedWatts is not None:
        w = (psu.specs or {}).get("wattage")
        if w:
            limite = int(w * 0.85)
            if build.estimatedWatts <= limite:
                hallazgos.append(f"✅ Fuente de {w}W tiene margen suficiente para ~{build.estimatedWatts}W estimados.")
            else:
                hallazgos.append(f"❌ Consumo estimado (~{build.estimatedWatts}W) queda muy justo para una fuente de {w}W (margen seguro ~{limite}W).")

    if cpu and not gpu and (cpu.specs or {}).get("hasIntegratedGraphics") is False:
        hallazgos.append("❌ Ese CPU no tiene gráficos integrados y no hay GPU: no daría video.")

    issues = build.issues or []
    if issues:
        for it in issues:
            txt = it.get("text")
            if txt and txt not in "\n".join(hallazgos):
                nivel = "❌" if it.get("level") == "error" else "⚠️"
                hallazgos.append(f"{nivel} {txt}")

    if not hallazgos:
        return (
            "Con las piezas que llevas seleccionadas no detecté incompatibilidades obvias. "
            "Aun así revisa: socket CPU↔placa, tipo de RAM, largo de GPU y potencia de la fuente."
        )

    return "Revisé tu armado actual:\n\n" + "\n".join(f"- {h}" for h in hallazgos)


def _extraer_presupuesto(texto: str) -> float | None:
    t = texto.replace(",", "")
    m = re.search(r"\$\s*(\d+(?:\.\d+)?)", t)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)\s*(?:usd|dolares|dollars|dlls)", t)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)\s*k\b", t)
        if m:
            return float(m.group(1)) * 1000
    if not m:
        m = re.search(r"\b(\d{3,5}(?:\.\d+)?)\b", t)
    if m:
        return float(m.group(1))
    return None


def _responder_presupuesto(texto: str) -> str | None:
    if not _contiene(texto, "presupuesto", "barat", "econom", "cuanto cuesta", "cuanto sale", "armar una pc", "recomiend", "me conviene", "que me compro", "que compro"):
        if not re.search(r"\$\s*\d+|\d+\s*(usd|dolares|k\b)", texto):
            return None

    presupuesto = _extraer_presupuesto(texto)
    if presupuesto is None:
        return (
            "¿Cuál es tu presupuesto aproximado en **USD**? Con eso te sugiero una combinación. "
            "Ejemplos: \"$500\", \"$800\", \"$1500\". "
            "Como referencia rápida: ~$500 USD (básica/oficina), ~$800 USD (gaming 1080p equilibrada), "
            "~$1200+ USD (gaming alto/1440p o trabajo pesado)."
        )

    if presupuesto < 350:
        return (
            f"Con **${presupuesto:,.0f} USD** es muy justo para una PC completa nueva. "
            "Te conviene subir un poco el presupuesto o considerar piezas usadas. "
            "Para lo más básico (oficina/estudio) apunta a: Ryzen 3 4100 o i3-14100F + placa económica + 16GB DDR4 + SSD 1TB + fuente 650W. "
            "Prioriza SSD y 16GB de RAM."
        )
    if presupuesto < 600:
        return (
            f"Con **${presupuesto:,.0f} USD** (gama de entrada) una combinación equilibrada sería:\n"
            "- CPU: Intel i3-14100F o Ryzen 5 7600 (según oferta)\n"
            "- Placa: B550 (AM4/DDR4) para ahorrar, o B650 si vas a AM5\n"
            "- RAM: 16GB (2x8GB) DDR4/DDR5 según la placa\n"
            "- Almacenamiento: SSD 1TB NVMe\n"
            "- GPU: GTX 1660 Super (para gaming 1080p)\n"
            "- Fuente: 650W 80+ Bronze\n\n"
            "Tip: CPU+placa+RAM deben ser compatibles (socket y tipo de RAM). Dime tu uso (juegos, oficina, diseño) y lo ajusto."
        )
    if presupuesto < 1000:
        return (
            f"Con **${presupuesto:,.0f} USD** (gama media) puedes armar algo muy sólido:\n"
            "- CPU: Ryzen 5 7600 (AM5) o Intel i5-14600K\n"
            "- Placa: B650 (AM5) o Z790 (LGA1700)\n"
            "- RAM: 16-32GB DDR5\n"
            "- GPU: GTX 1660 Super para 1080p económico, o ahorrar para una gama más alta\n"
            "- Almacenamiento: SSD 1TB NVMe\n"
            "- Fuente: 650W-750W confiable\n\n"
            "Buen balance para gaming 1080p y trabajo general. Si me dices tu uso principal, te recomiendo la prioridad (GPU vs CPU)."
        )
    if presupuesto < 1700:
        return (
            f"Con **${presupuesto:,.0f} USD** (gama alta) una build fuerte sería:\n"
            "- CPU: Ryzen 7 7800X3D (excelente para gaming) o i7-14700K (bueno en trabajo+gaming)\n"
            "- Placa: B650 / Z790 según CPU\n"
            "- RAM: 32GB DDR5 (2x16)\n"
            "- GPU: RTX 4080 Super (alto rendimiento 1440p/4K)\n"
            "- SSD: 1-2TB NVMe\n"
            "- Fuente: 1000W 80+ Gold (hay margen para la GPU)\n"
            "- Refrigeración: torre de aire o AIO 360mm\n\n"
            "Ojo con compatibilidad: 7800X3D va con placa AM5 y RAM DDR5; i7-14700K va con LGA1700."
        )
    return (
        f"Con **${presupuesto:,.0f} USD** (gama entusiasta) puedes ir a tope:\n"
        "- CPU: Ryzen 7 7800X3D (gaming) o i9-14900K / i9-10980XE (trabajo pesado)\n"
        "- RAM: 32-64GB DDR5\n"
        "- GPU: RTX 4080 Super o superior según disponibilidad\n"
        "- SSD: 2TB NVMe\n"
        "- Fuente: 1000W 80+ Gold\n"
        "- Refrigeración: AIO 360mm para CPUs de alto consumo\n\n"
        "A este nivel conviene cuidar refrigeración y fuente. Si me dices si es para gaming, diseño 3D o programación, te afino la recomendación."
    )


def _responder_componente(texto: str, comp: ComponenteChat | None) -> str | None:
    if not comp:
        if _contiene(texto, "que es", "para que sirve", "explicame") and _contiene(texto, "cpu", "gpu", "ram", "fuente", "placa", "motherboard", "ssd", "gabinete", "case", "cooler"):
            return _buscar_glosario(texto)
        return None

    campo = _explicar_campo(texto, comp)
    if campo:
        return campo

    base = _fmt_specs(comp)
    extra = []
    s = comp.specs or {}
    if comp.category == "cpu":
        extra.append("**En resumen:** este procesador define el rendimiento general. Verifica que su socket coincida con la placa y que la RAM sea del tipo correcto.")
        if s.get("hasIntegratedGraphics") is False:
            extra.append("Nota: no tiene gráficos integrados, así que necesitas una GPU.")
    elif comp.category == "gpu":
        extra.append("**En resumen:** esta tarjeta gráfica determina el rendimiento en juegos/3D. Revisa que quepa en tu gabinete y que la fuente tenga potencia suficiente.")
    elif comp.category == "motherboard":
        extra.append("**En resumen:** la placa base es el centro de compatibilidad (socket, tipo de RAM y formato).")
    elif comp.category == "ram":
        extra.append("**En resumen:** esta RAM debe coincidir en tipo (DDR4/DDR5) con tu placa base.")
    elif comp.category == "psu":
        extra.append("**En resumen:** la fuente debe cubrir el consumo total de tu armado con margen de seguridad.")
    elif comp.category == "case":
        extra.append("**En resumen:** el gabinete debe soportar el formato de tu placa y el largo de tu GPU.")
    elif comp.category == "cooler":
        extra.append("**En resumen:** el cooler debe aguantar el TDP de tu CPU.")

    return base + ("\n\n" + "\n".join(extra) if extra else "")


def _responder_build(build: BuildResumenChat | None) -> str:
    if not build or not build.parts:
        return "Aún no tienes un armado cargado. Selecciona componentes en el simulador y te ayudo a revisarlo."
    parts = build.parts
    seleccionados = [(cat, c) for cat, c in parts.items() if c]
    if not seleccionados:
        return "Tu armado está vacío. Empieza eligiendo una placa base y un procesador; con eso te guío paso a paso."
    lineas = [f"Llevas **{len(seleccionados)}** componente(s) seleccionados:"]
    for cat, c in seleccionados:
        precio = f" (${c.price:,.0f})" if c.price is not None else ""
        lineas.append(f"- {CATEGORIAS_NOMBRE.get(cat, cat)}: {c.name}{precio}")
    if build.totalPrice is not None:
        lineas.append(f"- **Total:** ${build.totalPrice:,.0f} USD")
    if build.estimatedWatts is not None:
        lineas.append(f"- **Consumo estimado:** {build.estimatedWatts} W")
    issues = build.issues or []
    if issues:
        lineas.append("\n**Alertas:**")
        for it in issues:
            nivel = "❌" if it.get("level") == "error" else "⚠️"
            lineas.append(f"- {nivel} {it.get('text','')}")
    else:
        lineas.append("\nNo veo alertas de compatibilidad por ahora.")
    return "\n".join(lineas)


SUGERENCIAS_BASE = [
    "¿Qué es el socket?",
    "¿DDR4 o DDR5?",
    "¿Qué fuente necesito?",
    "Recomiéndame por presupuesto",
]


def generar_respuesta(solicitud: SolicitudChat) -> tuple[str, list[str]]:
    texto = _norm(solicitud.mensaje)
    comp = solicitud.componente
    build = solicitud.build

    if _contiene(texto, "hola", "buenas", "hey", "ayuda", "que puedes hacer", "como funcionas"):
        return (
            "¡Hola! Soy el asistente de Build My PC. Puedo ayudarte con:\n"
            "- **Explicar componentes** (selecciona uno y pregúntame sus specs).\n"
            "- **Compatibilidad** (por qué una pieza no va con otra).\n"
            "- **Presupuesto** (dime cuánto tienes y para qué usas la PC).\n"
            "- **Dudas generales** (socket, RAM, TDP, GPU, etc.).\n\n"
            "Escribe tu duda o usa una sugerencia.",
            ["Explícame el componente seleccionado", "¿Mi armado es compatible?", "Recomiéndame por $800 USD", "¿Qué es el socket?"],
        )

    if _contiene(texto, "gracias", "thanks"):
        return ("¡Con gusto! Si tienes otra duda sobre tu armado o componentes, aquí estoy.", SUGERENCIAS_BASE)

    if _contiene(texto, "mi armado", "mi build", "que llevo", "mi configuracion", "como voy"):
        return (_responder_build(build), ["¿Mi armado es compatible?", "¿Qué me falta?", "Recomiéndame por presupuesto"])

    r = _responder_compatibilidad(texto, build)
    if r:
        return (r, ["¿Qué es el socket?", "¿DDR4 o DDR5?", "¿Qué fuente necesito?"])

    r = _responder_presupuesto(texto)
    if r:
        return (r, ["¿Mi armado es compatible?", "¿Qué es el cuello de botella?", "Explica la GPU"])

    r = _responder_componente(texto, comp)
    if r:
        return (r, ["¿Es compatible con mi armado?", "¿Qué significa el TDP?", "Recomiéndame por presupuesto"])

    g = _buscar_glosario(texto)
    if g:
        return (g, SUGERENCIAS_BASE)

    if _contiene(texto, "que me falta"):
        return (_responder_build(build), ["¿Mi armado es compatible?", "Recomiéndame por presupuesto"])

    if comp:
        return (
            "Puedo explicarte ese componente. Prueba con: \"explícame este componente\", \"qué es su socket/TDP/VRAM\", "
            "o pregúntame si es compatible con tu armado.\n\n" + _fmt_specs(comp),
            ["¿Es compatible con mi armado?", "¿Qué es el TDP?", "Recomiéndame por presupuesto"],
        )

    return (
        "Puedo ayudarte con dudas de componentes y compatibilidad. Por ejemplo:\n"
        "- \"¿Qué es el socket y por qué importa?\"\n"
        "- \"¿Qué me conviene con $800 USD?\"\n"
        "- \"¿Por qué mi CPU no es compatible con la placa?\"\n"
        "- Selecciona un componente y escribe \"explícame este componente\".\n\n"
        "¿Qué te gustaría saber?",
        SUGERENCIAS_BASE,
    )
