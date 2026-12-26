from datetime import date

from sqlalchemy import Connection, RowMapping, text

from app.models.filtros import Filtros
from app.repositories.filtros import montar_where

# As mesmas contas para o resumo e para a série mensal.
COLUNAS_TOTAIS = """
    count(*) AS acidentes,
    coalesce(sum(mortos), 0) AS mortos,
    coalesce(sum(feridos_graves), 0) AS feridos_graves,
    count(*) FILTER (WHERE acidente_grave) AS acidentes_graves
"""


def somar_totais(conexao: Connection, filtros: Filtros, inicio: date, fim: date) -> RowMapping:
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"SELECT {COLUNAS_TOTAIS} FROM acidentes_rj WHERE {where}"
    return conexao.execute(text(sql), parametros).mappings().one()
