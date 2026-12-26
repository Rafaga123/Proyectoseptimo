"""Router de autenticación."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.deps import obtener_nombre_perfil, obtener_nombre_rol, obtener_usuario_actual
from app.core.seguridad import cifrar_contrasena, crear_token_acceso, verificar_contrasena
from app.database import get_db
from app.models import Perfil, Rol, Usuario
from app.schemas.auth import SolicitudInicioSesion, SolicitudRegistro, TokenRespuesta, UsuarioRespuesta

router = APIRouter(prefix="/auth", tags=["Autenticación"])

# Limite simple para reducir abuso de multiples cuentas por misma IP.
MAX_CUENTAS_POR_IP = 4


def _obtener_ip(request: Request) -> str | None:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        # Toma la primera IP de la cadena.
        return forwarded.split(",")[0].strip()[:45] or None
    if request.client and request.client.host:
        return request.client.host[:45]
    return None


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
def registrar_usuario(datos: SolicitudRegistro, request: Request, db: Session = Depends(get_db)):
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

    ip = _obtener_ip(request)
    if ip:
        cuentas_misma_ip = db.scalar(select(func.count(Usuario.id)).where(Usuario.ip_registro == ip)) or 0
        if cuentas_misma_ip >= MAX_CUENTAS_POR_IP:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Se alcanzó el límite de cuentas creadas desde esta red. Inicia sesión con una cuenta existente.",
            )

    rol = _obtener_rol_por_defecto(db)
    usuario = Usuario(
        nombre_usuario=datos.nombre_usuario.strip(),
        correo=datos.correo.lower().strip(),
        contrasena_cifrada=cifrar_contrasena(datos.contrasena),
        rol_id=rol.id,
        perfil_id=None,
        activo=True,
        ip_registro=ip,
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
