"""Erros da API, sempre em português e dizendo qual campo corrigir."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel


class CampoInvalido(BaseModel):
    campo: str
    mensagem: str


class ErroFiltro(BaseModel):
    detail: str
    campos: list[CampoInvalido]


class FiltroInvalido(Exception):
    """O valor tem o formato certo, mas não serve para estes dados."""

    def __init__(self, campo: str, mensagem: str):
        self.campo = campo
        self.mensagem = mensagem


class BancoSemDados(Exception):
    pass


class TrechoInexistente(Exception):
    pass


def resposta_422(campos: list[CampoInvalido]) -> JSONResponse:
    erro = ErroFiltro(detail="Filtro inválido.", campos=campos)
    return JSONResponse(erro.model_dump(), status_code=422)


def traduzir(erro: dict) -> str:
    """Troca a mensagem em inglês do Pydantic por uma em português, conforme o tipo do erro."""
    tipo = erro["type"]
    if tipo == "extra_forbidden":
        return "Este filtro não existe nesta rota."
    if tipo in ("literal_error", "enum"):
        return f"Use um destes valores: {erro['ctx']['expected'].replace(' or ', ' ou ')}."
    if tipo == "greater_than_equal":
        return f"Use um número a partir de {erro['ctx']['ge']}."
    if tipo.startswith("date"):
        return "Use uma data válida no formato AAAA-MM-DD."
    if tipo.startswith("int"):
        return "Use um número inteiro."
    if tipo.startswith("bool"):
        return "Use true ou false."
    return "Valor inválido."


def registrar_erros(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    def formato_invalido(_: Request, erro: RequestValidationError) -> JSONResponse:
        return resposta_422([
            CampoInvalido(campo=str(e["loc"][-1]), mensagem=traduzir(e)) for e in erro.errors()
        ])

    @app.exception_handler(FiltroInvalido)
    def filtro_invalido(_: Request, erro: FiltroInvalido) -> JSONResponse:
        return resposta_422([CampoInvalido(campo=erro.campo, mensagem=erro.mensagem)])

    @app.exception_handler(TrechoInexistente)
    def trecho_inexistente(_: Request, __: TrechoInexistente) -> JSONResponse:
        mensagem = "Trecho não encontrado. O km inicial vai de 10 em 10, como 180."
        return JSONResponse({"detail": mensagem}, status_code=404)

    @app.exception_handler(BancoSemDados)
    def banco_sem_dados(_: Request, __: BancoSemDados) -> JSONResponse:
        return JSONResponse(
            {"detail": "Banco sem dados. Rode a carga antes de usar a API."}, status_code=503
        )
