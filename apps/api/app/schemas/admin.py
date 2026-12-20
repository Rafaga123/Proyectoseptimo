from datetime import datetime
from typing import Any

from pydantic import BaseModel


class AuditoriaRespuesta(BaseModel):
    id: int
    administrador_id: int
    administrador: str | None = None
    accion: str
    tabla_afectada: str
    registro_id: int | None = None
    detalle: dict[str, Any] | None = None
    ip_origen: str | None = None
    fecha: datetime

    class Config:
        from_attributes = True


class ResumenAuditoria(BaseModel):
    total: int
    creaciones: int
    ediciones: int
    eliminaciones: int
    ocultaciones: int


class UsuarioAdminRespuesta(BaseModel):
    id: int
    nombre_usuario: str
    correo: str
    rol: str
    perfil: str | None = None
    activo: bool
    ultimo_acceso: datetime | None = None
    creado_en: datetime

    class Config:
        from_attributes = True


class ResumenAdmin(BaseModel):
    total_usuarios: int
    administradores: int
    usuarios_activos: int
    componentes_activos: int
    armados: int
    eventos_auditoria: int
