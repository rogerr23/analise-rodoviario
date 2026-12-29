from sqlalchemy import Connection

from app.erros import FiltroInvalido
from app.models.trechos import (
    MINIMO_PADRAO, FiltrosRanking, FiltrosVariacao, Ranking, Trecho, TrechoVariacao,
    VariacaoTrechos,
)
from app.repositories.trechos import somar_por_trecho
from app.services.destaque import passa_da_oscilacao
from app.services.filtros import (
    Periodo, conferir_valores, limitar_periodo, periodo_dos_dados, ultimos_meses,
)
from app.services.resumo import periodos_anteriores, variacao_percentual

TAMANHO_TRECHO_KM = 10
MINIMO_VARIACAO = 20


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


def por_diferenca(trecho: TrechoVariacao) -> tuple:
    """No empate, vem antes o que tinha menos acidentes: a mudança pesa mais nele."""
    return -abs(trecho.diferenca), trecho.acidentes_antes, trecho.br, trecho.km_inicial


def montar_variacao(conexao: Connection, filtros: FiltrosVariacao) -> VariacaoTrechos:
    conferir_valores(conexao, filtros)
    dados = periodo_dos_dados(conexao)
    periodo = ultimos_meses(dados, filtros.meses)
    anteriores = periodos_anteriores(periodo, dados)
    if not anteriores:
        raise FiltroInvalido("meses", "O banco não tem os mesmos meses do ano anterior.")
    anterior = anteriores[0]

    def contar(p: Periodo) -> dict[tuple[int, int], int]:
        linhas = somar_por_trecho(conexao, filtros, *p)
        return {(linha["br"], linha["km_inicial"]): linha["acidentes"] for linha in linhas}

    antes, depois = contar(anterior), contar(periodo)
    todos = antes.keys() | depois.keys()  # inclui trechos com acidentes em só um dos períodos
    comparados = []
    for br, km in todos:
        a, d = antes.get((br, km), 0), depois.get((br, km), 0)
        if a + d >= MINIMO_VARIACAO:
            comparados.append(TrechoVariacao(
                br=br, km_inicial=km, km_final=km + TAMANHO_TRECHO_KM, acidentes_antes=a,
                acidentes=d, diferenca=d - a, variacao=variacao_percentual(a, d),
                destaque=passa_da_oscilacao(a, d),
            ))
    comparados.sort(key=por_diferenca)

    return VariacaoTrechos(
        data_inicio=periodo.inicio,
        data_fim=periodo.fim,
        data_inicio_anterior=anterior.inicio,
        data_fim_anterior=anterior.fim,
        minimo=MINIMO_VARIACAO,
        comparados=len(comparados),
        fora_do_minimo=len(todos) - len(comparados),
        altas=[t for t in comparados if t.diferenca > 0],
        quedas=[t for t in comparados if t.diferenca < 0],
    )
