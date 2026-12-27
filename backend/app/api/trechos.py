from typing import Annotated

from fastapi import APIRouter, Query

from app.banco import Conexao
from app.erros import ErroFiltro
from app.models.trechos import FiltrosRanking, FiltrosVariacao, Ranking, VariacaoTrechos
from app.services.trechos import montar_ranking, montar_variacao

router = APIRouter(prefix="/trechos", tags=["trechos"])


@router.get(
    "",
    summary="Ranking de trechos: mais acidentes ou mais graves",
    responses={422: {"model": ErroFiltro}},
)
def obter_ranking(conexao: Conexao, filtros: Annotated[FiltrosRanking, Query()]) -> Ranking:
    """Sem datas, usa todo o período do banco."""
    return montar_ranking(conexao, filtros)


@router.get(
    "/variacao",
    summary="Trechos com maior alta e maior queda",
    responses={422: {"model": ErroFiltro}},
)
def obter_variacao(
    conexao: Conexao, filtros: Annotated[FiltrosVariacao, Query()]
) -> VariacaoTrechos:
    """Compara os últimos meses com dados com os mesmos meses do ano anterior."""
    return montar_variacao(conexao, filtros)
