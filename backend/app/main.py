"""API do painel: uvicorn app.main:app --reload"""

from fastapi import FastAPI
from fastapi.middleware.gzip import GZipMiddleware

from app.api import acidentes, filtros, resumo, serie_mensal, trechos
from app.erros import registrar_erros

app = FastAPI(
    title="Análise Rodoviária",
    description="Acidentes nas rodovias federais do RJ, com dados abertos da PRF.",
)
# O mapa inteiro tem alguns MB de texto repetitivo, que comprime muito bem.
app.add_middleware(GZipMiddleware)
registrar_erros(app)
app.include_router(filtros.router)
app.include_router(resumo.router)
app.include_router(serie_mensal.router)
app.include_router(trechos.router)
app.include_router(acidentes.router)
