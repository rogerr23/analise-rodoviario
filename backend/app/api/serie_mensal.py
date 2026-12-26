from typing import Annotated

from fastapi import APIRouter, Query

from app.banco import Conexao
from app.erros import ErroFiltro
from app.models.filtros import Filtros
from app.models.serie_mensal import SerieMensal
from app.services.serie_mensal import montar_serie

router = APIRouter(tags=["resumo"])


@router.get(
    "/serie-mensal",
    summary="Evolução por mês",
    responses={422: {"model": ErroFiltro}},
)
def obter_serie_mensal(conexao: Conexao, filtros: Annotated[Filtros, Query()]) -> SerieMensal:
    """Sem datas, traz todos os meses do banco."""
    return montar_serie(conexao, filtros)
