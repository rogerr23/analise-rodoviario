from collections.abc import Sequence
from datetime import date

from sqlalchemy import Connection, RowMapping, text

from app.models.filtros import Filtros
from app.repositories.filtros import montar_where
from app.repositories.resumo import COLUNAS_TOTAIS


def somar_por_mes(
    conexao: Connection, filtros: Filtros, inicio: date, fim: date
) -> Sequence[RowMapping]:
    """Só traz os meses com acidentes."""
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT date_trunc('month', data)::date AS mes, {COLUNAS_TOTAIS}
        FROM acidentes_rj WHERE {where}
        GROUP BY 1
    """
    return conexao.execute(text(sql), parametros).mappings().all()
