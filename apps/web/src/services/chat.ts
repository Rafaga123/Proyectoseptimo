import { solicitudApi } from "./api";
import type { BuildState, CategoryId, PcComponent } from "../data/ModelsCatalog";

export interface MensajeChat {
  id: string;
  rol: "usuario" | "asistente";
  contenido: string;
}

export interface RespuestaChatApi {
  respuesta: string;
  sugerencias: string[];
  limite_restante: number | null;
  fuente?: "reglas" | "ia";
}

export interface EstadoChatApi {
  limite_diario: number;
  usados_hoy: number;
  restante: number;
  ia_activa?: boolean;
}

function mapearComponente(c: PcComponent | null | undefined) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    brand: c.brand,
    category: c.category,
    price: c.price,
    specs: c.specs ?? {},
  };
}

export function construirContextoBuild(build: BuildState) {
  const parts: Record<string, ReturnType<typeof mapearComponente>> = {};
  (Object.keys(build) as CategoryId[]).forEach((k) => {
    parts[k] = mapearComponente(build[k]);
  });

  const totalPrice = Object.values(build).reduce((acc, item) => acc + (item?.price ?? 0), 0);
  const estimatedWatts =
    (build.cpu?.specs.tdpWatts ?? 0) +
    (build.gpu?.specs.tdpWatts ?? 0) +
    (build.motherboard ? 50 : 0) +
    (build.ram ? 15 : 0) +
    (build.storage ? 10 : 0);

  // issues básicos (mismo criterio que evaluateBuild) para que el chat los explique
  const issues: { level: "error" | "warning"; text: string }[] = [];
  if (build.cpu && build.motherboard && build.cpu.specs.socket !== build.motherboard.specs.socket) {
    issues.push({ level: "error", text: `Socket incompatible: CPU (${build.cpu.specs.socket}) vs Placa (${build.motherboard.specs.socket}).` });
  }
  if (build.ram && build.motherboard && build.ram.specs.memoryType !== build.motherboard.specs.memoryType) {
    issues.push({ level: "error", text: `RAM ${build.ram.specs.memoryType} no entra en placa ${build.motherboard.specs.memoryType}.` });
  }
  if (build.gpu && build.case && (build.gpu.specs.lengthMm ?? 0) > (build.case.specs.maxGpuLengthMm ?? 999)) {
    issues.push({ level: "error", text: `La GPU (${build.gpu.specs.lengthMm}mm) no cabe en el Case (máx ${build.case.specs.maxGpuLengthMm}mm).` });
  }
  if (build.psu && estimatedWatts > (build.psu.specs.wattage ?? 0) * 0.85) {
    issues.push({ level: "error", text: `Fuente insuficiente: consumo estimado ${estimatedWatts}W supera el margen seguro de ${build.psu.specs.wattage}W.` });
  }
  if (build.cpu && !build.gpu && !build.cpu.specs.hasIntegratedGraphics) {
    issues.push({ level: "error", text: "Sin salida de video: este CPU no tiene gráficos integrados y falta GPU." });
  }
  if (build.cpu && !build.cooler) {
    issues.push({ level: "warning", text: "Falta seleccionar un disipador (Cooler) para el procesador." });
  }

  return { totalPrice, estimatedWatts, issues, parts };
}

export async function enviarMensajeChat(payload: {
  mensaje: string;
  componente?: PcComponent | null;
  build?: BuildState;
}): Promise<RespuestaChatApi> {
  return solicitudApi<RespuestaChatApi>("/chat/mensaje", {
    method: "POST",
    body: JSON.stringify({
      mensaje: payload.mensaje,
      componente: mapearComponente(payload.componente ?? null),
      build: payload.build ? construirContextoBuild(payload.build) : null,
    }),
  });
}

export async function obtenerEstadoChat(): Promise<EstadoChatApi> {
  return solicitudApi<EstadoChatApi>("/chat/estado");
}
