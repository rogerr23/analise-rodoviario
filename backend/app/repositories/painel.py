"""Consultas do painel. Aqui está a única leitura da tabela nacional `acidentes`."""

from collections.abc import Sequence
from datetime import date
from typing import Literal

from sqlalchemy import Connection, Row, RowMapping, text

from app.models.filtros import FiltrosSemData
from app.repositories.filtros import montar_where
from app.repositories.resumo import COLUNAS_TOTAIS

# O nome da coluna entra no texto do SQL, então só pode ser um destes.
Coluna = Literal[
    "dia_semana", "causa_acidente", "tipo_acidente", "tipo_pista", "condicao_meteorologica",
    "extract(hour FROM horario)::int",
]


def existe_trecho(conexao: Connection, br: int, km_inicial: int) -> bool:
    sql = """
        SELECT EXISTS (SELECT 1 FROM acidentes_rj
                       WHERE br <> 0 AND br = :br AND trecho_km_inicial = :km)
    """
    return conexao.execute(text(sql), {"br": br, "km": km_inicial}).scalar_one()


def somar_trecho(
    conexao: Connection, filtros: FiltrosSemData, inicio: date, fim: date, km_inicial: int
) -> RowMapping:
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT {COLUNAS_TOTAIS}, count(*) FILTER (WHERE local_suspeito) AS locais_suspeitos
        FROM acidentes_rj WHERE trecho_km_inicial = :km AND {where}
    """
    return conexao.execute(text(sql), parametros | {"km": km_inicial}).mappings().one()


def contar_por(
    conexao: Connection,
    coluna: Coluna,
    filtros: FiltrosSemData,
    inicio: date,
    fim: date,
    km_inicial: int,
) -> Sequence[Row]:
    """Valor, acidentes e acidentes graves, do valor mais comum para o menos comum."""
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT {coluna} AS valor, count(*) AS acidentes,
               count(*) FILTER (WHERE acidente_grave) AS acidentes_graves
        FROM acidentes_rj WHERE trecho_km_inicial = :km AND {where}
        GROUP BY 1 ORDER BY 2 DESC, 1
    """
    return conexao.execute(text(sql), parametros | {"km": km_inicial}).all()


def contar_trechos_do_brasil(
    conexao: Connection, filtros: FiltrosSemData, inicio: date, fim: date
) -> Sequence[Row]:
    """Acidentes e acidentes graves de cada trecho do país."""
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT count(*) AS acidentes, count(*) FILTER (WHERE acidente_grave) AS acidentes_graves
        FROM acidentes WHERE br <> 0 AND {where}
        GROUP BY uf, br, trecho_km_inicial
    """
    return conexao.execute(text(sql), parametros).all()
