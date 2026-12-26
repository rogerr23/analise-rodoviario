from typing import Annotated

from fastapi import APIRouter, Query

from app.banco import Conexao
from app.erros import ErroFiltro
from app.models.trechos import FiltrosRanking, Ranking
from app.services.trechos import montar_ranking

router = APIRouter(prefix="/trechos", tags=["trechos"])


@router.get(
    "",
    summary="Ranking de trechos: mais acidentes ou mais graves",
    responses={422: {"model": ErroFiltro}},
)
def obter_ranking(conexao: Conexao, filtros: Annotated[FiltrosRanking, Query()]) -> Ranking:
    """Sem datas, usa todo o período do banco."""
    return montar_ranking(conexao, filtros)
