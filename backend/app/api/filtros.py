from fastapi import APIRouter, HTTPException

from app.banco import Conexao
from app.models.filtros import FiltrosDisponiveis
from app.repositories import filtros as repositorio

router = APIRouter(tags=["filtros"])


@router.get("/filtros", summary="Rodovias e período disponíveis")
def obter_filtros(conexao: Conexao) -> FiltrosDisponiveis:
    inicio, fim = repositorio.buscar_periodo(conexao)
    if inicio is None or fim is None:
        raise HTTPException(503, "Banco sem dados. Rode a carga antes de usar a API.")
    return FiltrosDisponiveis(
        rodovias=repositorio.listar_rodovias(conexao), data_inicio=inicio, data_fim=fim
    )
