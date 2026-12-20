"""Utilidades de seguridad: hash de contraseñas y tokens JWT."""

import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone

import jwt

# En producción debe venir de una variable de entorno segura.
CLAVE_SECRETA = os.getenv("JWT_SECRET", "cambia-esta-clave-en-produccion")
ALGORITMO_JWT = "HS256"
HORAS_EXPIRACION_TOKEN = 8


def cifrar_contrasena(contrasena: str) -> str:
    """Genera un hash seguro con PBKDF2-HMAC-SHA256."""
    sal = secrets.token_hex(16)
    resumen = hashlib.pbkdf2_hmac("sha256", contrasena.encode("utf-8"), sal.encode("utf-8"), 120_000)
    return f"pbkdf2_sha256${sal}${resumen.hex()}"


def verificar_contrasena(contrasena: str, contrasena_cifrada: str) -> bool:
    """Comprueba una contraseña contra el hash guardado."""
    try:
        algoritmo, sal, resumen_guardado = contrasena_cifrada.split("$", 2)
    except ValueError:
        return False
    if algoritmo != "pbkdf2_sha256":
        return False
    resumen = hashlib.pbkdf2_hmac("sha256", contrasena.encode("utf-8"), sal.encode("utf-8"), 120_000)
    return hmac.compare_digest(resumen.hex(), resumen_guardado)


def crear_token_acceso(datos: dict) -> str:
    """Crea un JWT firmado con expiración."""
    carga = datos.copy()
    carga["exp"] = datetime.now(timezone.utc) + timedelta(hours=HORAS_EXPIRACION_TOKEN)
    return jwt.encode(carga, CLAVE_SECRETA, algorithm=ALGORITMO_JWT)


def decodificar_token(token: str) -> dict:
    """Decodifica y valida un JWT."""
    return jwt.decode(token, CLAVE_SECRETA, algorithms=[ALGORITMO_JWT])
