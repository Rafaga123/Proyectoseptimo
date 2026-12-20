"""Router de autenticación."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.deps import obtener_nombre_perfil, obtener_nombre_rol, obtener_usuario_actual
from app.core.seguridad import cifrar_contrasena, crear_token_acceso, verificar_contrasena
from app.database import get_db
from app.models import Perfil, Rol, Usuario
from app.schemas.auth import SolicitudInicioSesion, SolicitudRegistro, TokenRespuesta, UsuarioRespuesta

router = APIRouter(prefix="/auth", tags=["Autenticación"])


def _respuesta_usuario(db: Session, usuario: Usuario) -> UsuarioRespuesta:
    return UsuarioRespuesta(
        id=usuario.id,
        nombre_usuario=usuario.nombre_usuario,
        correo=usuario.correo,
        rol=obtener_nombre_rol(db, usuario.rol_id),
        perfil=obtener_nombre_perfil(db, usuario.perfil_id),
    )


def _obtener_rol_por_defecto(db: Session) -> Rol:
    rol = db.scalar(select(Rol).where(Rol.nombre == "usuario"))
    if not rol:
        # Respaldo por si la BD no tiene semillas.
        rol = Rol(nombre="usuario", descripcion="Usuario normal de la plataforma.")
        db.add(rol)
        db.flush()
    return rol


def _obtener_perfil_por_nombre(db: Session, nombre: str | None) -> Perfil | None:
    if not nombre:
        return None
    return db.scalar(select(Perfil).where(Perfil.nombre == nombre))


@router.post("/registro", response_model=TokenRespuesta)
def registrar_usuario(datos: SolicitudRegistro, db: Session = Depends(get_db)):
    existente = db.scalar(
        select(Usuario).where(
            or_(
                func.lower(Usuario.correo) == datos.correo.lower(),
                func.lower(Usuario.nombre_usuario) == datos.nombre_usuario.lower(),
            )
        )
    )
    if existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El correo o el nombre de usuario ya están registrados.",
        )

    rol = _obtener_rol_por_defecto(db)
    usuario = Usuario(
        nombre_usuario=datos.nombre_usuario.strip(),
        correo=datos.correo.lower().strip(),
        contrasena_cifrada=cifrar_contrasena(datos.contrasena),
        rol_id=rol.id,
        perfil_id=None,
        activo=True,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)

    token = crear_token_acceso({"sub": str(usuario.id), "rol": rol.nombre})
    return TokenRespuesta(access_token=token, usuario=_respuesta_usuario(db, usuario))


@router.post("/inicio-sesion", response_model=TokenRespuesta)
def iniciar_sesion(datos: SolicitudInicioSesion, db: Session = Depends(get_db)):
    usuario = db.scalar(select(Usuario).where(func.lower(Usuario.correo) == datos.correo.lower()))
    if not usuario or not verificar_contrasena(datos.contrasena, usuario.contrasena_cifrada):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Correo o contraseña incorrectos.")
    if not usuario.activo:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="La cuenta está desactivada.")

    usuario.ultimo_acceso = datetime.utcnow()
    db.commit()
    db.refresh(usuario)

    rol = obtener_nombre_rol(db, usuario.rol_id)
    token = crear_token_acceso({"sub": str(usuario.id), "rol": rol})
    return TokenRespuesta(access_token=token, usuario=_respuesta_usuario(db, usuario))


@router.get("/yo", response_model=UsuarioRespuesta)
def yo(usuario: Usuario = Depends(obtener_usuario_actual), db: Session = Depends(get_db)):
    return _respuesta_usuario(db, usuario)
