from collections.abc import Sequence
from datetime import date

from sqlalchemy import Connection, Row, text

from app.models.filtros import Filtros
from app.repositories.filtros import montar_where

COLUNAS_CSV = [
    "id", "data", "dia_semana", "horario", "uf", "br", "km", "municipio", "causa_acidente",
    "tipo_acidente", "classificacao_acidente", "fase_dia", "sentido_via",
    "condicao_meteorologica", "tipo_pista", "tracado_via", "uso_solo", "pessoas", "mortos",
    "feridos_leves", "feridos_graves", "ilesos", "ignorados", "feridos", "veiculos", "latitude",
    "longitude", "regional", "delegacia", "uop", "trecho_km_inicial", "acidente_grave",
    "local_suspeito", "tem_moto", "mortos_moto", "feridos_graves_moto",
]


def listar_pontos(conexao: Connection, filtros: Filtros, inicio: date, fim: date) -> Sequence[Row]:
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT id, data, br, km, tipo_acidente, mortos, feridos_graves,
               acidente_grave AS grave, local_suspeito, latitude, longitude
        FROM acidentes_rj WHERE {where} ORDER BY id
    """
    return conexao.execute(text(sql), parametros).all()


def listar_para_csv(
    conexao: Connection, filtros: Filtros, inicio: date, fim: date
) -> Sequence[Row]:
    where, parametros = montar_where(filtros, inicio, fim)
    sql = f"""
        SELECT {', '.join(COLUNAS_CSV)}
        FROM acidentes_rj WHERE {where} ORDER BY data, horario, id
    """
    return conexao.execute(text(sql), parametros).all()
