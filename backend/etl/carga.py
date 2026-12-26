"""Carrega um ou mais anos da PRF: python -m etl.carga 2024 2025 2026"""

import argparse
import hashlib
import sys
from dataclasses import dataclass
from pathlib import Path

import pandas as pd
from sqlalchemy import Connection, Engine, create_engine, text

from app.config import DATABASE_URL
from etl.transformacao import (
    COLUNAS_OCORRENCIAS, COLUNAS_PESSOAS, ArquivoInvalido, ler_csv, marcar_suspeitos,
    transformar,
)

PASTA_PADRAO = Path(__file__).resolve().parents[2] / "data" / "raw"


@dataclass
class Relatorio:
    ano: int
    lidas: int
    gravadas: int
    rejeitadas: pd.Series

    def __str__(self) -> str:
        linhas = [
            f"Carga de {self.ano}",
            f"  lidas:      {self.lidas}",
            f"  gravadas:   {self.gravadas}",
            f"  rejeitadas: {len(self.rejeitadas)}",
        ]
        linhas += [f"    {n} x {motivo}" for motivo, n in self.rejeitadas.value_counts().items()]
        return "\n".join(linhas)


def sha256(caminho: Path) -> str:
    with caminho.open("rb") as arquivo:
        return hashlib.file_digest(arquivo, "sha256").hexdigest()


def gravar_acidentes(conexao: Connection, df: pd.DataFrame) -> None:
    """Usa COPY, bem mais rápido que um INSERT por linha."""
    linhas = df.astype(object).where(df.notna(), None)
    with conexao.connection.driver_connection.cursor() as cursor:
        with cursor.copy(f"COPY acidentes ({', '.join(df.columns)}) FROM STDIN") as copia:
            for linha in linhas.itertuples(index=False, name=None):
                copia.write_row(linha)


def recalcular_suspeitos(conexao: Connection) -> None:
    """Refaz a marca em todos os anos, porque a mediana usa todos os acidentes do banco."""
    df = pd.read_sql(
        text("SELECT id, uf, br, km, latitude, longitude FROM acidentes ORDER BY id"), conexao
    )
    ids = df.loc[marcar_suspeitos(df), "id"].tolist()
    conexao.execute(text("UPDATE acidentes SET local_suspeito = false WHERE local_suspeito"))
    conexao.execute(
        text("UPDATE acidentes SET local_suspeito = true WHERE id = ANY(:ids)"), {"ids": ids}
    )


def carregar_ano(engine: Engine, ano: int, pasta: Path = PASTA_PADRAO) -> Relatorio:
    ocorrencias = pasta / f"datatran{ano}.csv"
    pessoas = pasta / f"acidentes{ano}.csv"

    # Tudo é lido e validado antes de tocar no banco.
    origem = ler_csv(ocorrencias, COLUNAS_OCORRENCIAS)
    df, rejeitadas = transformar(origem, ler_csv(pessoas, COLUNAS_PESSOAS), ano)

    periodo = {"inicio": f"{ano}-01-01", "fim": f"{ano + 1}-01-01"}
    # Uma transação só: se algo falhar, os dados anteriores continuam no banco.
    with engine.begin() as conexao:
        conexao.execute(
            text("DELETE FROM acidentes WHERE data >= :inicio AND data < :fim"), periodo
        )
        gravar_acidentes(conexao, df)
        recalcular_suspeitos(conexao)
        conexao.execute(
            text("""
                INSERT INTO cargas (ano, arquivo_ocorrencias, sha256_ocorrencias,
                    arquivo_pessoas, sha256_pessoas,
                    linhas_lidas, linhas_gravadas, linhas_rejeitadas)
                VALUES (:ano, :oc, :hash_oc, :pe, :hash_pe, :lidas, :gravadas, :rejeitadas)
            """),
            {
                "ano": ano, "oc": ocorrencias.name, "hash_oc": sha256(ocorrencias),
                "pe": pessoas.name, "hash_pe": sha256(pessoas),
                "lidas": len(origem), "gravadas": len(df), "rejeitadas": len(rejeitadas),
            },
        )
        gravadas = conexao.execute(
            text("SELECT count(*) FROM acidentes WHERE data >= :inicio AND data < :fim"), periodo
        ).scalar_one()
    return Relatorio(ano, len(origem), gravadas, rejeitadas)


def resumo_suspeitos(engine: Engine) -> str:
    """Por ano, no fim de tudo: carregar um ano pode mudar a marca dos outros."""
    with engine.connect() as conexao:
        anos = conexao.execute(text("""
            SELECT extract(year FROM data)::int, count(*), count(*) FILTER (WHERE uf = 'RJ')
            FROM acidentes WHERE local_suspeito GROUP BY 1 ORDER BY 1
        """)).all()
    return "\n".join(
        ["Local suspeito no banco", *(f"  {ano}: {total} (RJ: {rj})" for ano, total, rj in anos)]
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Carrega os acidentes da PRF, um ano por vez.")
    parser.add_argument("anos", nargs="+", type=int)
    parser.add_argument("--pasta", type=Path, default=PASTA_PADRAO)
    args = parser.parse_args()

    engine = create_engine(DATABASE_URL)
    for ano in args.anos:
        try:
            print(carregar_ano(engine, ano, args.pasta), flush=True)
        except (ArquivoInvalido, FileNotFoundError) as erro:
            sys.exit(f"Carga de {ano} cancelada, banco sem alterações neste ano: {erro}")
    print(resumo_suspeitos(engine))


if __name__ == "__main__":
    main()
