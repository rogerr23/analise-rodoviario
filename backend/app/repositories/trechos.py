from collections.abc import Sequence
from datetime import date

from sqlalchemy import Connection, RowMapping, text

from app.models.filtros import FiltrosSemData
from app.repositories.filtros import montar_where
from app.repositories.resumo import COLUNAS_TOTAIS


def somar_por_trecho(
    conexao: Connection, filtros: FiltrosSemData, inicio: date, fim: date
) -> Sequence[RowMapping]:
    """Sem `br = 0`: rodovia não identificada não forma um trecho."""
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT br, trecho_km_inicial AS km_inicial, {COLUNAS_TOTAIS}
        FROM acidentes_rj WHERE br <> 0 AND {where}
        GROUP BY br, trecho_km_inicial
    """
    return conexao.execute(text(sql), parametros).mappings().all()
