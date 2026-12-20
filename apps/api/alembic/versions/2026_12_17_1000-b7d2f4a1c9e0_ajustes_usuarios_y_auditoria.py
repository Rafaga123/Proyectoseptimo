"""ajustes para usuarios y auditoria

Revision ID: b7d2f4a1c9e0
Revises: af20af5d8590
Create Date: 2026-12-17 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "b7d2f4a1c9e0"
down_revision: Union[str, Sequence[str], None] = "af20af5d8590"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Usuarios: nombre de usuario visible y perfil opcional.
    op.add_column("usuarios", sa.Column("nombre_usuario", sa.String(length=50), nullable=True))
    op.execute(
        """
        UPDATE usuarios
        SET nombre_usuario = CONCAT('usuario_', id)
        WHERE nombre_usuario IS NULL
        """
    )
    op.alter_column("usuarios", "nombre_usuario", nullable=False)
    op.create_unique_constraint("uq_usuarios_nombre_usuario", "usuarios", ["nombre_usuario"])

    op.alter_column("usuarios", "perfil_id", existing_type=sa.Integer(), nullable=True)

    # Auditoría: IP de origen e índice por acción.
    op.add_column("auditoria", sa.Column("ip_origen", sa.String(length=45), nullable=True))
    op.create_index("ix_auditoria_accion", "auditoria", ["accion"], unique=False)

    # Datos base necesarios para operar la plataforma.
    roles = sa.table(
        "roles",
        sa.column("id", sa.Integer),
        sa.column("nombre", sa.String),
        sa.column("descripcion", sa.Text),
    )
    perfiles = sa.table(
        "perfiles",
        sa.column("id", sa.Integer),
        sa.column("nombre", sa.String),
        sa.column("descripcion", sa.Text),
    )
    op.bulk_insert(
        roles,
        [
            {"id": 1, "nombre": "usuario", "descripcion": "Usuario normal de la plataforma."},
            {
                "id": 2,
                "nombre": "administrador",
                "descripcion": "Administrador con acceso al panel y a auditorías.",
            },
        ],
    )
    op.bulk_insert(
        perfiles,
        [
            {"id": 1, "nombre": "gamer", "descripcion": "Perfil orientado a juegos."},
            {"id": 2, "nombre": "diseno", "descripcion": "Perfil orientado a diseño y creación."},
            {
                "id": 3,
                "nombre": "productividad",
                "descripcion": "Perfil orientado a trabajo y estudio.",
            },
            {"id": 4, "nombre": "electrico", "descripcion": "Perfil orientado a consumo y eficiencia."},
        ],
    )
    # Ajusta secuencias para inserts futuros.
    op.execute("SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles))")
    op.execute("SELECT setval('perfiles_id_seq', (SELECT MAX(id) FROM perfiles))")


def downgrade() -> None:
    op.execute("DELETE FROM perfiles WHERE id IN (1, 2, 3, 4)")
    op.execute("DELETE FROM roles WHERE id IN (1, 2)")

    op.drop_index("ix_auditoria_accion", table_name="auditoria")
    op.drop_column("auditoria", "ip_origen")

    op.alter_column("usuarios", "perfil_id", existing_type=sa.Integer(), nullable=False)
    op.drop_constraint("uq_usuarios_nombre_usuario", "usuarios", type_="unique")
    op.drop_column("usuarios", "nombre_usuario")
