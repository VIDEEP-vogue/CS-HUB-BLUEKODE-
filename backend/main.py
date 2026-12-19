from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import get_connection, init_db
from routers import auth, admin, scoreboard, archive, events


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    init_db()
    yield


app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(scoreboard.router, prefix="/api/v1")
app.include_router(archive.router, prefix="/api/v1")
app.include_router(events.router, prefix="/api/v1")


@app.get("/api/v1/health")
def health_check():
    conn = get_connection()
    try:
        conn.execute("SELECT 1;")
        return {"status": "ok", "project": settings.PROJECT_NAME}
    finally:
        conn.close()