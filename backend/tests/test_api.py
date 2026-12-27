"""Confere as rotas da API com o banco de teste."""

import csv
from io import StringIO

import pytest
from fastapi.testclient import TestClient

from app.banco import abrir_conexao
from app.main import app


@pytest.fixture(scope="module")
def cliente(engine):
    def conexao_de_teste():
        with engine.connect() as conexao:
            yield conexao

    app.dependency_overrides[abrir_conexao] = conexao_de_teste
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_filtros_so_traz_o_rj(cliente):
    resposta = cliente.get("/filtros")
    assert resposta.status_code == 200
    assert resposta.json() == {
        "rodovias": [40, 101, 116, 354, 356, 393, 465, 485, 493, 495],
        "data_inicio": "2024-01-01",
        "data_fim": "2026-11-30",
    }


JAN_A_NOV = {"data_inicio": "2026-01-01", "data_fim": "2026-11-30"}


def test_resumo_compara_com_os_mesmos_meses(cliente):
    resumo = cliente.get("/resumo", params=JAN_A_NOV).json()
    ano_2025, ano_2024 = resumo["comparacoes"]

    assert (resumo["totais"]["acidentes"], resumo["totais"]["mortos"]) == (6104, 332)
    assert (ano_2025["totais"]["acidentes"], ano_2025["totais"]["mortos"]) == (5754, 304)
    assert (ano_2024["totais"]["acidentes"], ano_2024["totais"]["mortos"]) == (5800, 290)
    assert (ano_2025["variacao"]["acidentes"], ano_2025["variacao"]["mortos"]) == (6.1, 9.2)


def test_resumo_sem_datas_usa_o_ultimo_mes(cliente):
    resumo = cliente.get("/resumo").json()
    assert (resumo["data_inicio"], resumo["data_fim"]) == ("2026-11-01", "2026-11-30")
    assert [c["data_inicio"] for c in resumo["comparacoes"]] == ["2025-11-01", "2024-11-01"]


def test_resumo_nao_compara_ano_incompleto_com_completo(cliente):
    ate_dezembro = {"data_inicio": "2026-01-01", "data_fim": "2026-12-31"}
    assert (
        cliente.get("/resumo", params=ate_dezembro).json()
        == cliente.get("/resumo", params=JAN_A_NOV).json()
    )


def test_resumo_sem_ano_anterior_nao_inventa_variacao(cliente):
    params = {"data_inicio": "2024-01-01", "data_fim": "2024-12-31"}
    resumo = cliente.get("/resumo", params=params).json()
    assert resumo["totais"]["acidentes"] == 6393
    assert resumo["comparacoes"] == []


@pytest.mark.parametrize("filtro, acidentes", [
    ({"moto": True}, 3320),
    ({"ocultar_suspeitos": True}, 6104 - 178),
])
def test_filtros_de_moto_e_de_locais_suspeitos(cliente, filtro, acidentes):
    resumo = cliente.get("/resumo", params=JAN_A_NOV | filtro).json()
    assert resumo["totais"]["acidentes"] == acidentes


@pytest.mark.parametrize("params, campo", [
    ({"br": "abc"}, "br"),
    ({"br": 999}, "br"),
    ({"data_inicio": "30/11/2026"}, "data_inicio"),
    ({"data_inicio": "2026-11-30", "data_fim": "2026-01-01"}, "data_inicio"),
    ({"data_inicio": "2027-01-01"}, "data_inicio"),
    ({"fase_dia": "noite"}, "fase_dia"),
    ({"tipo_acidente": "Colisão"}, "tipo_acidente"),
    ({"uf": "SP"}, "uf"),
])
def test_filtro_invalido_diz_o_campo(cliente, params, campo):
    resposta = cliente.get("/resumo", params=params)
    assert resposta.status_code == 422
    assert [c["campo"] for c in resposta.json()["campos"]] == [campo]


def test_serie_mensal_soma_os_totais_de_cada_ano(cliente):
    meses = cliente.get("/serie-mensal").json()["meses"]
    assert (meses[0]["mes"], meses[-1]["mes"], len(meses)) == ("2024-01-01", "2026-11-01", 35)

    def somar(ano):
        do_ano = [m for m in meses if m["mes"].startswith(ano)]
        return sum(m["acidentes"] for m in do_ano), sum(m["mortos"] for m in do_ano)

    assert [somar(ano) for ano in ("2024", "2025", "2026")] == [(6393, 333), (6428, 330), (6104, 332)]


def test_serie_mensal_mostra_meses_sem_acidentes(cliente):
    """A BR-485 tem 9 acidentes em 35 meses."""
    meses = cliente.get("/serie-mensal", params={"br": 485}).json()["meses"]
    assert len(meses) == 35
    assert sum(m["acidentes"] for m in meses) == 9


def primeiros(ranking):
    return [
        (t["br"], t["km_inicial"], t["acidentes"], t["mortos"], pytest.approx(t["percentual_graves"], abs=0.11))
        for t in ranking["trechos"][:5]
    ]


def test_ranking_por_acidentes(cliente):
    ranking = cliente.get("/trechos", params={"data_inicio": "2025-01-01"}).json()
    assert primeiros(ranking) == [
        (116, 180, 624, 26, 17.0),
        (116, 170, 561, 19, 17.5),
        (40, 110, 511, 13, 14.5),
        (101, 320, 485, 13, 11.3),
        (101, 310, 411, 12, 12.4),
    ]
    assert (len(ranking["trechos"]), ranking["fora_do_minimo"]) == (169, 0)


def test_ranking_por_gravidade(cliente):
    params = {"data_inicio": "2025-01-01", "ordem": "gravidade", "minimo": 50}
    ranking = cliente.get("/trechos", params=params).json()
    assert primeiros(ranking) == [
        (101, 450, 51, 6, 41.2),
        (393, 250, 50, 7, 36.0),
        (101, 400, 119, 20, 31.9),
        (40, 50, 80, 8, 31.2),
        (101, 410, 90, 4, 31.1),
    ]
    assert (len(ranking["trechos"]), ranking["fora_do_minimo"]) == (69, 100)


def test_ranking_por_gravidade_usa_minimo_de_30(cliente):
    ranking = cliente.get("/trechos", params={"ordem": "gravidade"}).json()
    assert ranking["minimo"] == 30
    assert min(t["acidentes"] for t in ranking["trechos"]) >= 30


def test_minimo_nao_vale_no_ranking_por_acidentes(cliente):
    resposta = cliente.get("/trechos", params={"minimo": 50})
    assert resposta.status_code == 422
    assert resposta.json()["campos"][0]["campo"] == "minimo"


@pytest.mark.parametrize("meses, comparados, fora, altas, quedas", [
    (1, 14, 130, 4, 9),
    (3, 54, 105, 30, 20),
    (6, 89, 78, 49, 38),
    (9, 101, 68, 53, 43),
    (12, 119, 50, 69, 47),
])
def test_variacao_em_cada_periodo(cliente, meses, comparados, fora, altas, quedas):
    v = cliente.get("/trechos/variacao", params={"meses": meses}).json()
    assert (v["comparados"], v["fora_do_minimo"]) == (comparados, fora)
    assert (len(v["altas"]), len(v["quedas"])) == (altas, quedas)


def test_variacao_abre_em_6_meses_com_as_maiores_mudancas(cliente):
    v = cliente.get("/trechos/variacao").json()
    assert (v["data_inicio"], v["data_fim"]) == ("2026-06-01", "2026-11-30")
    assert (v["data_inicio_anterior"], v["data_fim_anterior"]) == ("2025-06-01", "2025-11-30")

    def tres(lista):
        return [(t["br"], t["km_inicial"], t["acidentes_antes"], t["acidentes"]) for t in lista[:3]]

    assert tres(v["altas"]) == [(116, 180, 148, 192), (116, 170, 140, 178), (101, 290, 64, 92)]
    assert tres(v["quedas"]) == [(40, 100, 105, 82), (116, 110, 35, 19), (116, 280, 39, 23)]


@pytest.mark.parametrize("params, campo", [
    ({"meses": 2}, "meses"),
    ({"data_inicio": "2026-01-01"}, "data_inicio"),
])
def test_variacao_recusa_outro_periodo(cliente, params, campo):
    resposta = cliente.get("/trechos/variacao", params=params)
    assert resposta.status_code == 422
    assert [c["campo"] for c in resposta.json()["campos"]] == [campo]


@pytest.mark.parametrize("br, km, acidentes, graves, por_acidentes, por_gravidade", [
    (116, 180, 906, 161, 5, 1420),
    (101, 450, 74, 32, 635, 163),
    (101, 550, 46, 27, 1085, 18),
])
def test_painel_mostra_a_posicao_no_brasil(
    cliente, br, km, acidentes, graves, por_acidentes, por_gravidade
):
    painel = cliente.get(f"/trechos/{br}/{km}").json()
    totais, posicao = painel["totais"], painel["posicao_brasil"]
    assert (totais["acidentes"], totais["acidentes_graves"]) == (acidentes, graves)
    assert (posicao["acidentes"], posicao["trechos"]) == (por_acidentes, 6244)
    assert (posicao["gravidade"], posicao["trechos_no_minimo"]) == (por_gravidade, 1653)


def test_divisoes_do_painel_somam_o_total(cliente):
    """Com filtro, para garantir que ele chega em todas as consultas."""
    painel = cliente.get("/trechos/116/180", params={"moto": True}).json()
    total = painel["totais"]["acidentes"]
    assert 0 < total < 906
    divisoes = [campo for campo in painel if campo.startswith("por_")]
    assert len(divisoes) == 6
    for campo in divisoes:
        assert sum(item["acidentes"] for item in painel[campo]) == total, campo


@pytest.mark.parametrize("caminho", ["/trechos/116/185", "/trechos/0/0", "/trechos/230/0"])
def test_painel_de_trecho_que_nao_existe_no_rj(cliente, caminho):
    assert cliente.get(caminho).status_code == 404


TOTAL_RJ = 6393 + 6428 + 6104


def test_mapa_traz_todos_os_pontos_dentro_do_rj(cliente):
    pontos = cliente.get("/acidentes/mapa").json()["features"]
    assert len(pontos) == TOTAL_RJ
    assert sum(p["properties"]["local_suspeito"] for p in pontos) == 512
    for ponto in pontos:
        longitude, latitude = ponto["geometry"]["coordinates"]
        assert -45 < longitude < -40.9 and -23.5 < latitude < -20.7


def ler_exportacao(resposta):
    return list(csv.DictReader(StringIO(resposta.content.decode("utf-8-sig")), delimiter=";"))


def test_exportacao_traz_so_o_rj_com_os_totais_certos(cliente):
    linhas = ler_exportacao(cliente.get("/acidentes/exportar"))
    assert len(linhas) == TOTAL_RJ
    assert {linha["uf"] for linha in linhas} == {"RJ"}
    assert sum(int(linha["mortos"]) for linha in linhas) == 333 + 330 + 332


def test_mapa_e_exportacao_aplicam_os_filtros(cliente):
    params = JAN_A_NOV | {"moto": True}
    assert len(cliente.get("/acidentes/mapa", params=params).json()["features"]) == 3320
    assert len(ler_exportacao(cliente.get("/acidentes/exportar", params=params))) == 3320
