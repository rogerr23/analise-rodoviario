from sqlalchemy import Connection

from app.models.filtros import Filtros
from app.models.resumo import Comparacao, Destaque, Resumo, Totais, Variacao
from app.repositories.resumo import somar_totais
from app.services.destaque import passa_da_oscilacao
from app.services.filtros import (
    Periodo, conferir_valores, limitar_periodo, periodo_dos_dados, ultimos_meses,
    voltar_anos,
)


def calcular_totais(conexao: Connection, filtros: Filtros, periodo: Periodo) -> Totais:
    return Totais(**somar_totais(conexao, filtros, *periodo))


def variacao_percentual(antes: int, depois: int) -> float | None:
    return round(100 * (depois - antes) / antes, 1) if antes else None


def periodos_anteriores(periodo: Periodo, dados: Periodo) -> list[Periodo]:
    """Só entram períodos inteiros no banco e que não se sobrepõem ao pedido."""
    primeiro_mes = dados.inicio.replace(day=1)
    anteriores = []
    anterior = voltar_anos(periodo, 1)
    while anterior.inicio >= primeiro_mes and anterior.fim < periodo.inicio:
        anteriores.append(anterior)
        anterior = voltar_anos(periodo, len(anteriores) + 1)
    return anteriores


def montar_resumo(conexao: Connection, filtros: Filtros) -> Resumo:
    conferir_valores(conexao, filtros)
    dados = periodo_dos_dados(conexao)
    if filtros.data_inicio is None and filtros.data_fim is None:
        periodo = ultimos_meses(dados, 1)
    else:
        periodo = limitar_periodo(filtros, dados)

    atual = calcular_totais(conexao, filtros, periodo)
    comparacoes = []
    for anterior in periodos_anteriores(periodo, dados):
        totais = calcular_totais(conexao, filtros, anterior)
        variacao = Variacao(**{
            campo: variacao_percentual(getattr(totais, campo), getattr(atual, campo))
            for campo in Variacao.model_fields
        })
        destaque = Destaque(**{
            campo: passa_da_oscilacao(getattr(totais, campo), getattr(atual, campo))
            for campo in Destaque.model_fields
        })
        comparacoes.append(Comparacao(
            data_inicio=anterior.inicio, data_fim=anterior.fim, totais=totais, variacao=variacao,
            destaque=destaque,
        ))
    return Resumo(
        data_inicio=periodo.inicio, data_fim=periodo.fim, totais=atual, comparacoes=comparacoes
    )
