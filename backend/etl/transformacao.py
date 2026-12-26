"""Leitura, validação e regras de cálculo. Nada aqui acessa o banco."""

from pathlib import Path

import numpy as np
import pandas as pd

COLUNAS_OCORRENCIAS = [
    "id", "data_inversa", "dia_semana", "horario", "uf", "br", "km", "municipio",
    "causa_acidente", "tipo_acidente", "classificacao_acidente", "fase_dia",
    "sentido_via", "condicao_metereologica", "tipo_pista", "tracado_via", "uso_solo",
    "pessoas", "mortos", "feridos_leves", "feridos_graves", "ilesos", "ignorados",
    "feridos", "veiculos", "latitude", "longitude", "regional", "delegacia", "uop",
]
COLUNAS_PESSOAS = ["id", "tipo_veiculo", "mortos", "feridos_graves"]
CONTAGENS = [
    "pessoas", "mortos", "feridos_leves", "feridos_graves", "ilesos", "ignorados",
    "feridos", "veiculos",
]
MOTOS = ["Motocicleta", "Motoneta", "Ciclomotor"]

TAMANHO_TRECHO_KM = 10

VIZINHANCA_KM = 2
MINIMO_VIZINHOS = 6
DISTANCIA_SUSPEITA_KM = 10
KM_POR_GRAU = 111


class ArquivoInvalido(Exception):
    """O arquivo não tem o formato esperado; nada deve ser gravado."""


def ler_csv(caminho: Path, colunas: list[str]) -> pd.DataFrame:
    df = pd.read_csv(caminho, sep=";", encoding="latin1", dtype=str, keep_default_na=False)
    faltando = [c for c in colunas if c not in df.columns]
    if faltando:
        raise ArquivoInvalido(f"{caminho.name}: faltam as colunas {faltando}")
    df = df[colunas]
    return df.mask(df.isin(["NA", ""]))


def para_numero(coluna: pd.Series) -> pd.Series:
    """Aceita vírgula decimal e notação científica; o que não for número vira nulo."""
    return pd.to_numeric(coluna.str.replace(",", ".", regex=False), errors="coerce")


def resumir_motos(pessoas: pd.DataFrame) -> pd.DataFrame:
    """Uma linha por acidente com moto, com os ocupantes de moto mortos e feridos graves."""
    motos = pessoas[pessoas["tipo_veiculo"].isin(MOTOS)]
    return pd.DataFrame({
        "id": para_numero(motos["id"]),
        "mortos_moto": para_numero(motos["mortos"]).fillna(0),
        "feridos_graves_moto": para_numero(motos["feridos_graves"]).fillna(0),
    }).groupby("id", as_index=False).sum()


def transformar(
    ocorrencias: pd.DataFrame, pessoas: pd.DataFrame, ano: int
) -> tuple[pd.DataFrame, pd.Series]:
    """Devolve os acidentes prontos para gravar e o motivo de cada linha rejeitada."""
    if set(para_numero(ocorrencias["id"])) != set(para_numero(pessoas["id"])):
        raise ArquivoInvalido(f"{ano}: os dois arquivos não têm os mesmos acidentes")

    df = ocorrencias.rename(
        columns={"data_inversa": "data", "condicao_metereologica": "condicao_meteorologica"}
    )
    numericas = ["id", "br", "km", "latitude", "longitude", *CONTAGENS]
    for coluna in numericas:
        df[coluna] = para_numero(df[coluna])

    data = pd.to_datetime(df["data"], format="%Y-%m-%d", errors="coerce")
    horario = pd.to_datetime(df["horario"], format="%H:%M:%S", errors="coerce")

    # O primeiro problema encontrado é o motivo registrado.
    motivo = pd.Series(None, index=df.index, dtype=object)
    problemas = [(f"{c} ausente ou inválido", df[c].isna()) for c in numericas]
    problemas += [
        ("id repetido", df["id"].duplicated()),
        (f"data ausente ou fora de {ano}", data.dt.year != ano),
        ("horario ausente ou inválido", horario.isna()),
        ("uf ausente", df["uf"].isna()),
        ("km negativo", df["km"] < 0),
        ("contagem negativa", (df[CONTAGENS] < 0).any(axis=1)),
    ]
    for texto, linhas in problemas:
        motivo[linhas & motivo.isna()] = texto

    rejeitadas = motivo.dropna()
    df = df[motivo.isna()].copy()
    if df.empty:
        raise ArquivoInvalido(f"{ano}: nenhuma linha válida")

    df["trecho_km_inicial"] = df["km"] // TAMANHO_TRECHO_KM * TAMANHO_TRECHO_KM
    df["acidente_grave"] = (df["mortos"] > 0) | (df["feridos_graves"] > 0)

    df = df.merge(resumir_motos(pessoas), on="id", how="left")
    df["tem_moto"] = df["mortos_moto"].notna()
    colunas_moto = ["mortos_moto", "feridos_graves_moto"]
    df[colunas_moto] = df[colunas_moto].fillna(0)

    inteiras = ["id", "br", "trecho_km_inicial", *CONTAGENS, *colunas_moto]
    df[inteiras] = df[inteiras].astype("int64")
    return df, rejeitadas


def marcar_suspeitos(df: pd.DataFrame) -> pd.Series:
    """Marca coordenadas longe da mediana dos acidentes próximos na mesma UF e BR.

    A distância usa a aproximação plana de 111 km por grau: a regra é uma triagem,
    não uma medição.
    """
    suspeito = pd.Series(False, index=df.index)
    metros = (df["km"].astype(float) * 1000).round().astype("int64")
    for (_, br), grupo in df.groupby(["uf", "br"]):
        if br == 0:  # rodovia não identificada: o km não é comparável
            continue
        ordem = metros[grupo.index].sort_values(kind="stable")
        km = ordem.to_numpy()
        pontos = df.loc[ordem.index, ["latitude", "longitude"]].to_numpy(dtype=float)
        unicos, posicao = np.unique(km, return_inverse=True)
        inicio = np.searchsorted(km, unicos - VIZINHANCA_KM * 1000, side="left")
        fim = np.searchsorted(km, unicos + VIZINHANCA_KM * 1000, side="right")
        medianas = np.array([np.median(pontos[i:f], axis=0) for i, f in zip(inicio, fim)])
        suficientes = (fim - inicio >= MINIMO_VIZINHOS)[posicao]

        graus = pontos - medianas[posicao]
        graus[:, 1] *= np.cos(np.radians(pontos[:, 0]))
        distancia = np.hypot(graus[:, 0], graus[:, 1]) * KM_POR_GRAU
        suspeito[ordem.index] = suficientes & (distancia > DISTANCIA_SUSPEITA_KM)
    return suspeito
