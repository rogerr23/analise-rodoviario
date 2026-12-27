from typing import Annotated

from fastapi import APIRouter, Query, Response

from app.banco import Conexao
from app.erros import ErroFiltro
from app.models.acidentes import Mapa
from app.models.filtros import Filtros
from app.services.acidentes import montar_csv, montar_mapa

router = APIRouter(
    prefix="/acidentes", tags=["acidentes"], responses={422: {"model": ErroFiltro}}
)


@router.get("/mapa", summary="Pontos do mapa em GeoJSON")
def obter_mapa(conexao: Conexao, filtros: Annotated[Filtros, Query()]) -> Mapa:
    """Sem datas, traz todos os acidentes do RJ no banco."""
    return montar_mapa(conexao, filtros)


@router.get(
    "/exportar",
    summary="CSV com os filtros aplicados",
    response_class=Response,
    responses={200: {"content": {"text/csv": {}}}},
)
def exportar(conexao: Conexao, filtros: Annotated[Filtros, Query()]) -> Response:
    """Uma linha por acidente, com `;` e vírgula decimal, para abrir direto na planilha."""
    nome, conteudo = montar_csv(conexao, filtros)
    return Response(
        conteudo.encode("utf-8-sig"),  # a marca inicial faz o Excel reconhecer os acentos
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{nome}"'},
    )
