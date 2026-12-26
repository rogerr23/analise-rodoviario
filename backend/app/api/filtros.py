from fastapi import APIRouter

from app.banco import Conexao
from app.models.filtros import FiltrosDisponiveis
from app.repositories.filtros import listar_rodovias
from app.services.filtros import periodo_dos_dados

router = APIRouter(tags=["filtros"])


@router.get("/filtros", summary="Rodovias e período disponíveis")
def obter_filtros(conexao: Conexao) -> FiltrosDisponiveis:
    dados = periodo_dos_dados(conexao)
    return FiltrosDisponiveis(
        rodovias=listar_rodovias(conexao), data_inicio=dados.inicio, data_fim=dados.fim
    )
