from pydantic import BaseModel, EmailStr, Field


class SolicitudRegistro(BaseModel):
    nombre_usuario: str = Field(min_length=3, max_length=50)
    correo: EmailStr
    contrasena: str = Field(min_length=8, max_length=128)


class SolicitudInicioSesion(BaseModel):
    correo: EmailStr
    contrasena: str


class UsuarioRespuesta(BaseModel):
    id: int
    nombre_usuario: str
    correo: EmailStr
    rol: str
    perfil: str | None = None

    class Config:
        from_attributes = True


class TokenRespuesta(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioRespuesta
