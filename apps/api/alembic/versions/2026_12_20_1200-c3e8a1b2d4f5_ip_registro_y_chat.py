"""agrega ip de registro y tabla de chat

Revision ID: c3e8a1b2d4f5
Revises: b7d2f4a1c9e0
Create Date: 2026-12-20 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "c3e8a1b2d4f5"
down_revision: Union[str, Sequence[str], None] = "b7d2f4a1c9e0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("usuarios", sa.Column("ip_registro", sa.String(length=45), nullable=True))

    op.create_table(
        "chat_mensajes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("usuario_id", sa.Integer(), nullable=False),
        sa.Column("rol", sa.String(length=20), nullable=False),  # usuario | asistente
        sa.Column("contenido", sa.Text(), nullable=False),
        sa.Column("ip_origen", sa.String(length=45), nullable=True),
        sa.Column("creado_en", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["usuario_id"], ["usuarios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_chat_mensajes_usuario_fecha", "chat_mensajes", ["usuario_id", "creado_en"], unique=False)
    op.create_index("ix_chat_mensajes_fecha", "chat_mensajes", ["creado_en"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_chat_mensajes_fecha", table_name="chat_mensajes")
    op.drop_index("ix_chat_mensajes_usuario_fecha", table_name="chat_mensajes")
    op.drop_table("chat_mensajes")
    op.drop_column("usuarios", "ip_registro")
