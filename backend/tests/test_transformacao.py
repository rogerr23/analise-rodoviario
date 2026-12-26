"""Casos em que a leitura dos arquivos poderia gerar dado errado sem dar erro."""

import pandas as pd

from etl.transformacao import COLUNAS_OCORRENCIAS, transformar


def ocorrencias(*linhas: dict) -> pd.DataFrame:
    base = dict.fromkeys(COLUNAS_OCORRENCIAS, "0") | {
        "data_inversa": "2025-03-10", "horario": "08:30:00", "uf": "RJ", "br": "101",
        "km": "187,5", "latitude": "-22,9", "longitude": "-43,2",
    }
    return pd.DataFrame([base | linha for linha in linhas])


def pessoas(*linhas: tuple) -> pd.DataFrame:
    return pd.DataFrame(linhas, columns=["id", "tipo_veiculo", "mortos", "feridos_graves"])


def test_moto_nao_multiplica_o_acidente():
    df, _ = transformar(
        ocorrencias({"id": "1"}, {"id": "2"}),
        pessoas(
            ("1", "Motocicleta", "1", "0"),
            ("1", "Motocicleta", "0", "1"),
            ("1", "Automóvel", "1", "0"),  # morto, mas não estava na moto
            ("2", "Automóvel", "0", "0"),
        ),
        2025,
    )
    assert len(df) == 2
    assert df["tem_moto"].tolist() == [True, False]
    assert df["mortos_moto"].tolist() == [1, 0]
    assert df["feridos_graves_moto"].tolist() == [1, 0]


def test_id_em_notacao_cientifica():
    df, _ = transformar(
        ocorrencias({"id": "6e+05"}), pessoas(("6e+05", "Motoneta", "0", "0")), 2025
    )
    assert df["id"].tolist() == [600000]
    assert df["tem_moto"].tolist() == [True]
