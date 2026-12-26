"""Confere o banco com os números de docs/dados.md."""

import pandas as pd
import pytest
from sqlalchemy import text

from etl.carga import PASTA_PADRAO, carregar_ano
from etl.transformacao import (
    COLUNAS_OCORRENCIAS, COLUNAS_PESSOAS, ler_csv, marcar_suspeitos, transformar,
)


def consultar(engine, sql, **parametros):
    with engine.connect() as conexao:
        return [tuple(linha) for linha in conexao.execute(text(sql), parametros)]


@pytest.mark.parametrize("tabela, inicio, fim, acidentes, mortos", [
    ("acidentes", "2024-01-01", "2024-12-31", 73202, 6163),
    ("acidentes", "2025-01-01", "2025-12-31", 72529, 6043),
    ("acidentes", "2026-01-01", "2026-11-30", 67389, 5612),
    ("acidentes_rj", "2024-01-01", "2024-12-31", 6393, 333),
    ("acidentes_rj", "2025-01-01", "2025-12-31", 6428, 330),
    ("acidentes_rj", "2026-01-01", "2026-11-30", 6104, 332),
])
def test_totais(engine, tabela, inicio, fim, acidentes, mortos):
    sql = f"SELECT count(*), sum(mortos) FROM {tabela} WHERE data BETWEEN :inicio AND :fim"
    assert consultar(engine, sql, inicio=inicio, fim=fim) == [(acidentes, mortos)]


def test_moto_no_rj(engine):
    sql = """
        SELECT extract(year FROM data)::int, count(*), sum(mortos_moto)
        FROM acidentes_rj WHERE tem_moto AND extract(month FROM data) <= 11
        GROUP BY 1 ORDER BY 1
    """
    assert consultar(engine, sql) == [(2024, 2914, 117), (2025, 3096, 78), (2026, 3320, 131)]


RANKING = """
    SELECT br, trecho_km_inicial, count(*), sum(mortos),
           (100.0 * avg(acidente_grave::int))::float AS graves
    FROM acidentes_rj WHERE br <> 0 AND data >= '2025-01-01'
    GROUP BY 1, 2
"""


def porcento(valor):
    """A referência tem uma casa decimal; 25 de 80 (31,25%) aparece nela como 31,2%."""
    return pytest.approx(valor, abs=0.0501)


def test_trechos_com_mais_acidentes(engine):
    assert consultar(engine, RANKING + "ORDER BY 3 DESC LIMIT 5") == [
        (116, 180, 624, 26, porcento(17.0)),
        (116, 170, 561, 19, porcento(17.5)),
        (40, 110, 511, 13, porcento(14.5)),
        (101, 320, 485, 13, porcento(11.3)),
        (101, 310, 411, 12, porcento(12.4)),
    ]


def test_trechos_mais_graves(engine):
    sql = RANKING + "HAVING count(*) >= 50 ORDER BY avg(acidente_grave::int) DESC LIMIT 5"
    assert consultar(engine, sql) == [
        (101, 450, 51, 6, porcento(41.2)),
        (393, 250, 50, 7, porcento(36.0)),
        (101, 400, 119, 20, porcento(31.9)),
        (40, 50, 80, 8, porcento(31.2)),
        (101, 410, 90, 4, porcento(31.1)),
    ]


def test_locais_suspeitos_de_2025_e_2026():
    """A referência de 450 no RJ foi calculada só com estes dois anos."""
    if not (PASTA_PADRAO / "datatran2025.csv").exists():
        pytest.skip("CSVs da PRF ausentes em data/raw")
    anos = [
        transformar(
            ler_csv(PASTA_PADRAO / f"datatran{ano}.csv", COLUNAS_OCORRENCIAS),
            ler_csv(PASTA_PADRAO / f"acidentes{ano}.csv", COLUNAS_PESSOAS),
            ano,
        )[0]
        for ano in (2025, 2026)
    ]
    df = pd.concat(anos, ignore_index=True)
    assert marcar_suspeitos(df[df["uf"] == "RJ"]).sum() == 450


# Muda se qualquer valor de qualquer linha mudar.
CONTEUDO = "SELECT count(*), sum(hashtextextended(a::text, 0)) FROM acidentes a"


def test_recarregar_nao_muda_nada(engine):
    antes = consultar(engine, CONTEUDO)
    carregar_ano(engine, 2025)
    assert consultar(engine, CONTEUDO) == antes
