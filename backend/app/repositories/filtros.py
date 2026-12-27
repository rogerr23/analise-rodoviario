from datetime import date

from sqlalchemy import Connection, text

from app.models.filtros import FiltrosSemData


def montar_where(filtros: FiltrosSemData, inicio: date, fim: date) -> tuple[str, dict]:
    """Único lugar que transforma os filtros comuns em SQL.

    Os valores vão sempre como parâmetros, nunca dentro do texto da consulta.
    """
    condicoes = ["data BETWEEN :inicio AND :fim"]
    parametros = {"inicio": inicio, "fim": fim}
    colunas = {
        "br": filtros.br,
        "acidente_grave": filtros.grave,
        "fase_dia": filtros.fase_dia,
        "tipo_acidente": filtros.tipo_acidente,
        "tem_moto": filtros.moto,
    }
    for coluna, valor in colunas.items():
        if valor is not None:
            condicoes.append(f"{coluna} = :{coluna}")
            parametros[coluna] = valor
    if filtros.ocultar_suspeitos:
        condicoes.append("NOT local_suspeito")
    return " AND ".join(condicoes), parametros


def listar_rodovias(conexao: Connection) -> list[int]:
    """`br = 0` é rodovia não identificada, então não vira opção de filtro."""
    sql = "SELECT DISTINCT br FROM acidentes_rj WHERE br <> 0 ORDER BY br"
    return list(conexao.execute(text(sql)).scalars())


def listar_tipos_acidente(conexao: Connection) -> list[str]:
    sql = """
        SELECT DISTINCT tipo_acidente FROM acidentes_rj
        WHERE tipo_acidente IS NOT NULL ORDER BY tipo_acidente
    """
    return list(conexao.execute(text(sql)).scalars())


def buscar_periodo(conexao: Connection) -> tuple[date | None, date | None]:
    """Primeira e última data com acidentes; as duas são nulas se o banco estiver vazio."""
    inicio, fim = conexao.execute(text("SELECT min(data), max(data) FROM acidentes_rj")).one()
    return inicio, fim
