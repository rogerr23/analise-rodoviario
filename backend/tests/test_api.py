"""Confere as rotas da API com o banco de teste."""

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
