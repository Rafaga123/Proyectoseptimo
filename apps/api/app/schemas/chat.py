from typing import Any, Optional

from pydantic import BaseModel, Field


class ComponenteChat(BaseModel):
    id: str | None = None
    name: str
    brand: str | None = None
    category: str | None = None
    price: float | None = None
    specs: dict[str, Any] = Field(default_factory=dict)


class BuildResumenChat(BaseModel):
    totalPrice: float | None = None
    estimatedWatts: int | None = None
    issues: list[dict[str, Any]] = Field(default_factory=list)
    parts: dict[str, Optional[ComponenteChat]] = Field(default_factory=dict)


class SolicitudChat(BaseModel):
    mensaje: str = Field(min_length=1, max_length=800)
    componente: ComponenteChat | None = None
    build: BuildResumenChat | None = None


class RespuestaChat(BaseModel):
    respuesta: str
    sugerencias: list[str] = Field(default_factory=list)
    limite_restante: int | None = None
    fuente: str = "reglas"  # "reglas" (Fase 1) o "ia" (Fase 2)
