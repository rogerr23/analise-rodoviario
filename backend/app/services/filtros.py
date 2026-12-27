"""Regras de período e conferência dos filtros com o que existe no banco."""

from calendar import monthrange
from datetime import date
from typing import NamedTuple

from sqlalchemy import Connection

from app.erros import BancoSemDados, FiltroInvalido
from app.models.filtros import Filtros, FiltrosSemData
from app.repositories import filtros as repositorio


class Periodo(NamedTuple):
    inicio: date
    fim: date


def periodo_dos_dados(conexao: Connection) -> Periodo:
    inicio, fim = repositorio.buscar_periodo(conexao)
    if inicio is None or fim is None:
        raise BancoSemDados
    return Periodo(inicio, fim)


def conferir_valores(conexao: Connection, filtros: FiltrosSemData) -> None:
    """Sem isto, uma BR ou um tipo errado devolveria zero acidentes, e não um erro."""
    if filtros.br is not None:
        rodovias = repositorio.listar_rodovias(conexao)
        if filtros.br not in rodovias:
            raise FiltroInvalido("br", f"Use uma destas rodovias: {', '.join(map(str, rodovias))}.")
    if filtros.tipo_acidente is not None:
        tipos = repositorio.listar_tipos_acidente(conexao)
        if filtros.tipo_acidente not in tipos:
            raise FiltroInvalido("tipo_acidente", f"Use um destes tipos: {', '.join(tipos)}.")


def limitar_periodo(filtros: Filtros, dados: Periodo) -> Periodo:
    """Corta o período pedido no que existe no banco.

    Pedir até dezembro com dados até novembro não pode comparar 11 meses com 12.
    """
    if filtros.data_inicio and filtros.data_fim and filtros.data_inicio > filtros.data_fim:
        raise FiltroInvalido("data_inicio", "A data inicial deve ser anterior à data final.")
    disponivel = f"Há dados de {dados.inicio:%d/%m/%Y} a {dados.fim:%d/%m/%Y}."
    if filtros.data_inicio and filtros.data_inicio > dados.fim:
        raise FiltroInvalido("data_inicio", disponivel)
    if filtros.data_fim and filtros.data_fim < dados.inicio:
        raise FiltroInvalido("data_fim", disponivel)
    return Periodo(
        max(filtros.data_inicio or dados.inicio, dados.inicio),
        min(filtros.data_fim or dados.fim, dados.fim),
    )


def ultimos_meses(dados: Periodo, meses: int) -> Periodo:
    """Meses corridos até o último com dados, contando com ele."""
    ano, mes = divmod(dados.fim.year * 12 + dados.fim.month - meses, 12)
    return Periodo(date(ano, mes + 1, 1), dados.fim)


def voltar_anos(periodo: Periodo, anos: int) -> Periodo:
    """Os mesmos meses, `anos` antes. Fim de mês continua fim de mês, mesmo em ano bissexto."""

    def voltar(dia: date, fim_do_mes: bool) -> date:
        ano = dia.year - anos
        ultimo = monthrange(ano, dia.month)[1]
        return date(ano, dia.month, ultimo if fim_do_mes else min(dia.day, ultimo))

    fim = periodo.fim
    termina_o_mes = fim.day == monthrange(fim.year, fim.month)[1]
    return Periodo(voltar(periodo.inicio, False), voltar(fim, termina_o_mes))
