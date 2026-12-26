"""API do painel: uvicorn app.main:app --reload"""

from fastapi import FastAPI

from app.api import filtros

app = FastAPI(
    title="Análise Rodoviária",
    description="Acidentes nas rodovias federais do RJ, com dados abertos da PRF.",
)
app.include_router(filtros.router)
