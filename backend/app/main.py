import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import Base, engine
from .routers import (auth, accounts, categories, transactions, recurring,
                      installments, wishes, settings, dashboard, analytics)

app = FastAPI(title="FinTrack")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"],
                   allow_headers=["*"])

Base.metadata.create_all(bind=engine)

for r in (auth, accounts, categories, transactions, recurring,
          installments, wishes, settings, dashboard, analytics):
    app.include_router(r.router, prefix="/api")

# Раздача собранного фронта
STATIC_DIR = os.getenv("FTRACK_STATIC_DIR", "/app/static")
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")