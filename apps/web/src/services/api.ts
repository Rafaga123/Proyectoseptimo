const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export function obtenerToken(): string | null {
  try {
    return localStorage.getItem("bmp-token");
  } catch {
    return null;
  }
}

export function guardarToken(token: string) {
  try {
    localStorage.setItem("bmp-token", token);
  } catch {
    // silencioso
  }
}

export function limpiarToken() {
  try {
    localStorage.removeItem("bmp-token");
  } catch {
    // silencioso
  }
}

export async function solicitudApi<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = obtenerToken();
  const headers = new Headers(opciones.headers ?? {});
  if (!headers.has("Content-Type") && opciones.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const respuesta = await fetch(`${API_BASE}${ruta}`, { ...opciones, headers });
  const texto = await respuesta.text();
  const datos = texto ? JSON.parse(texto) : null;

  if (!respuesta.ok) {
    const detalle = datos?.detail;
    const mensaje = typeof detalle === "string" ? detalle : "Error al comunicarse con el servidor.";
    throw new Error(mensaje);
  }

  return datos as T;
}
