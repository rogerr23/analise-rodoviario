from sqlalchemy import Connection

from app.erros import FiltroInvalido
from app.models.trechos import MINIMO_PADRAO, FiltrosRanking, Ranking, Trecho
from app.repositories.trechos import somar_por_trecho
from app.services.filtros import conferir_valores, limitar_periodo, periodo_dos_dados

TAMANHO_TRECHO_KM = 10


def por_acidentes(trecho: Trecho) -> tuple:
    return -trecho.acidentes, -trecho.acidentes_graves, trecho.br, trecho.km_inicial


def por_gravidade(trecho: Trecho) -> tuple:
    """Usa a proporção exata: o percentual arredondado criaria empates falsos."""
    proporcao = trecho.acidentes_graves / trecho.acidentes
    return -proporcao, -trecho.acidentes, trecho.br, trecho.km_inicial


def montar_ranking(conexao: Connection, filtros: FiltrosRanking) -> Ranking:
    if filtros.ordem == "acidentes" and filtros.minimo is not None:
        raise FiltroInvalido("minimo", "O mínimo só vale com ordem=gravidade.")
    conferir_valores(conexao, filtros)
    periodo = limitar_periodo(filtros, periodo_dos_dados(conexao))

    todos = [
        Trecho(**linha, km_final=linha["km_inicial"] + TAMANHO_TRECHO_KM)
        for linha in somar_por_trecho(conexao, filtros, *periodo)
    ]
    if filtros.ordem == "acidentes":
        minimo, trechos = None, sorted(todos, key=por_acidentes)
    else:
        # Com poucos acidentes, um único caso grave já levaria o trecho ao topo.
        minimo = filtros.minimo or MINIMO_PADRAO
        trechos = sorted((t for t in todos if t.acidentes >= minimo), key=por_gravidade)

    return Ranking(
        data_inicio=periodo.inicio,
        data_fim=periodo.fim,
        ordem=filtros.ordem,
        minimo=minimo,
        fora_do_minimo=len(todos) - len(trechos),
        trechos=trechos,
    )
