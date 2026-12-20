"""Dependencias compartidas de la API."""

from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.seguridad import decodificar_token
from app.database import get_db
from app.models import Perfil, Rol, Usuario


def obtener_usuario_actual(
    authorization: Annotated[str | None, Header()] = None,
    db: Session = Depends(get_db),
) -> Usuario:
    """Obtiene el usuario autenticado a partir del token Bearer."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No autenticado.")

    token = authorization.removeprefix("Bearer ").strip()
    try:
        datos = decodificar_token(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido o expirado.")

    usuario_id = datos.get("sub")
    if not usuario_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido.")

    usuario = db.get(Usuario, int(usuario_id))
    if not usuario or not usuario.activo:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuario no disponible.")
    return usuario


def exigir_administrador(usuario: Usuario = Depends(obtener_usuario_actual), db: Session = Depends(get_db)) -> Usuario:
    """Permite el acceso solo a usuarios con rol administrador."""
    rol = db.get(Rol, usuario.rol_id)
    if not rol or rol.nombre != "administrador":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acceso solo para administradores.")
    return usuario


def obtener_nombre_rol(db: Session, rol_id: int) -> str:
    rol = db.get(Rol, rol_id)
    return rol.nombre if rol else "desconocido"


def obtener_nombre_perfil(db: Session, perfil_id: int | None) -> str | None:
    if perfil_id is None:
        return None
    perfil = db.get(Perfil, perfil_id)
    return perfil.nombre if perfil else None
