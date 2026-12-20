"""Router del panel de administración y auditorías."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.core.deps import exigir_administrador, obtener_nombre_perfil, obtener_nombre_rol
from app.database import get_db
from app.models import Armado, Auditoria, Componente, Rol, Usuario
from app.schemas.admin import AuditoriaRespuesta, ResumenAdmin, ResumenAuditoria, UsuarioAdminRespuesta

router = APIRouter(prefix="/admin", tags=["Administración"], dependencies=[Depends(exigir_administrador)])


@router.get("/resumen", response_model=ResumenAdmin)
def obtener_resumen(db: Session = Depends(get_db)):
    total_usuarios = db.scalar(select(func.count(Usuario.id))) or 0
    administradores = (
        db.scalar(select(func.count(Usuario.id)).join(Rol, Rol.id == Usuario.rol_id).where(Rol.nombre == "administrador"))
        or 0
    )
    usuarios_activos = db.scalar(select(func.count(Usuario.id)).where(Usuario.activo.is_(True))) or 0
    componentes_activos = db.scalar(select(func.count(Componente.id)).where(Componente.activo.is_(True))) or 0
    armados = db.scalar(select(func.count(Armado.id))) or 0
    eventos_auditoria = db.scalar(select(func.count(Auditoria.id))) or 0
    return ResumenAdmin(
        total_usuarios=total_usuarios,
        administradores=administradores,
        usuarios_activos=usuarios_activos,
        componentes_activos=componentes_activos,
        armados=armados,
        eventos_auditoria=eventos_auditoria,
    )


@router.get("/usuarios", response_model=list[UsuarioAdminRespuesta])
def listar_usuarios(db: Session = Depends(get_db)):
    usuarios = db.scalars(select(Usuario).order_by(desc(Usuario.creado_en))).all()
    return [
        UsuarioAdminRespuesta(
            id=u.id,
            nombre_usuario=u.nombre_usuario,
            correo=u.correo,
            rol=obtener_nombre_rol(db, u.rol_id),
            perfil=obtener_nombre_perfil(db, u.perfil_id),
            activo=u.activo,
            ultimo_acceso=u.ultimo_acceso,
            creado_en=u.creado_en,
        )
        for u in usuarios
    ]


@router.get("/auditorias/resumen", response_model=ResumenAuditoria)
def resumen_auditorias(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count(Auditoria.id))) or 0

    def contar(accion: str) -> int:
        return db.scalar(select(func.count(Auditoria.id)).where(Auditoria.accion == accion)) or 0

    return ResumenAuditoria(
        total=total,
        creaciones=contar("crear"),
        ediciones=contar("editar"),
        eliminaciones=contar("eliminar"),
        ocultaciones=contar("ocultar"),
    )


@router.get("/auditorias", response_model=list[AuditoriaRespuesta])
def listar_auditorias(
    db: Session = Depends(get_db),
    accion: str | None = Query(default=None),
    tabla: str | None = Query(default=None),
    q: str | None = Query(default=None, description="Busca por tabla, acción o nombre de administrador"),
    limite: int = Query(default=100, ge=1, le=500),
):
    consulta = (
        select(Auditoria, Usuario.nombre_usuario)
        .join(Usuario, Usuario.id == Auditoria.administrador_id)
        .order_by(desc(Auditoria.fecha))
    )
    if accion:
        consulta = consulta.where(Auditoria.accion == accion)
    if tabla:
        consulta = consulta.where(Auditoria.tabla_afectada == tabla)
    if q:
        patron = f"%{q.lower()}%"
        consulta = consulta.where(
            func.lower(Auditoria.tabla_afectada).like(patron)
            | func.lower(Auditoria.accion).like(patron)
            | func.lower(Usuario.nombre_usuario).like(patron)
        )

    filas = db.execute(consulta.limit(limite)).all()
    return [
        AuditoriaRespuesta(
            id=a.id,
            administrador_id=a.administrador_id,
            administrador=nombre_admin,
            accion=a.accion,
            tabla_afectada=a.tabla_afectada,
            registro_id=a.registro_id,
            detalle=a.detalle,
            ip_origen=a.ip_origen,
            fecha=a.fecha,
        )
        for a, nombre_admin in filas
    ]
