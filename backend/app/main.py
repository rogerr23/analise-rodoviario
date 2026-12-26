"""API do painel: uvicorn app.main:app --reload"""

from fastapi import FastAPI

from app.api import filtros, resumo, serie_mensal, trechos
from app.erros import registrar_erros

app = FastAPI(
    title="Análise Rodoviária",
    description="Acidentes nas rodovias federais do RJ, com dados abertos da PRF.",
)
registrar_erros(app)
app.include_router(filtros.router)
app.include_router(resumo.router)
app.include_router(serie_mensal.router)
app.include_router(trechos.router)
