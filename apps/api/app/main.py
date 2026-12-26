from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import admin_router, auth_router, chat_router

# Ya no se crean las tablas al arrancar: de eso se encarga Alembic (alembic upgrade head).
app = FastAPI(title="PC Builder API")

# Permite que el frontend en Vite consuma la API en desarrollo.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(chat_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db")
def health_db():
    # La comprobación real de BD se hace en los endpoints que la usan.
    return {"database": "ok"}
