from datetime import date

from sqlalchemy import Connection

from app.models.filtros import Filtros
from app.models.serie_mensal import Mes, SerieMensal
from app.repositories.serie_mensal import somar_por_mes
from app.services.filtros import Periodo, conferir_valores, limitar_periodo, periodo_dos_dados


def listar_meses(periodo: Periodo) -> list[date]:
    primeiro = periodo.inicio.year * 12 + periodo.inicio.month - 1
    ultimo = periodo.fim.year * 12 + periodo.fim.month - 1
    return [date(n // 12, n % 12 + 1, 1) for n in range(primeiro, ultimo + 1)]


def montar_serie(conexao: Connection, filtros: Filtros) -> SerieMensal:
    conferir_valores(conexao, filtros)
    periodo = limitar_periodo(filtros, periodo_dos_dados(conexao))

    # Mês sem acidentes entra com zero; se sumisse, o gráfico ligaria os meses vizinhos.
    zerado = {"acidentes": 0, "mortos": 0, "feridos_graves": 0, "acidentes_graves": 0}
    com_acidentes = {linha["mes"]: linha for linha in somar_por_mes(conexao, filtros, *periodo)}
    meses = [Mes(**{**zerado, **com_acidentes.get(mes, {}), "mes": mes})
             for mes in listar_meses(periodo)]
    return SerieMensal(data_inicio=periodo.inicio, data_fim=periodo.fim, meses=meses)
