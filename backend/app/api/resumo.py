from typing import Annotated

from fastapi import APIRouter, Query

from app.banco import Conexao
from app.erros import ErroFiltro
from app.models.filtros import Filtros
from app.models.resumo import Resumo
from app.services.resumo import montar_resumo

router = APIRouter(tags=["resumo"])


@router.get(
    "/resumo",
    summary="Totais do período e variação contra os anos anteriores",
    responses={422: {"model": ErroFiltro}},
)
def obter_resumo(conexao: Conexao, filtros: Annotated[Filtros, Query()]) -> Resumo:
    """Sem datas, usa o último mês com dados."""
    return montar_resumo(conexao, filtros)
