from datetime import date

from sqlalchemy import Connection, text


def listar_rodovias(conexao: Connection) -> list[int]:
    """`br = 0` é rodovia não identificada, então não vira opção de filtro."""
    sql = "SELECT DISTINCT br FROM acidentes_rj WHERE br <> 0 ORDER BY br"
    return list(conexao.execute(text(sql)).scalars())


def buscar_periodo(conexao: Connection) -> tuple[date | None, date | None]:
    """Primeira e última data com acidentes; as duas são nulas se o banco estiver vazio."""
    inicio, fim = conexao.execute(text("SELECT min(data), max(data) FROM acidentes_rj")).one()
    return inicio, fim
