import csv
from decimal import Decimal
from io import StringIO

from sqlalchemy import Connection

from app.models.acidentes import Acidente, DadosDoPonto, Mapa, Ponto
from app.models.filtros import Filtros
from app.repositories import acidentes as repositorio
from app.services.filtros import conferir_valores, limitar_periodo, periodo_dos_dados


def montar_mapa(conexao: Connection, filtros: Filtros) -> Mapa:
    conferir_valores(conexao, filtros)
    periodo = limitar_periodo(filtros, periodo_dos_dados(conexao))
    return Mapa(features=[
        Acidente(
            geometry=Ponto(coordinates=(linha.longitude, linha.latitude)),
            properties=DadosDoPonto.model_validate(linha, from_attributes=True),
        )
        for linha in repositorio.listar_pontos(conexao, filtros, *periodo)
    ])


def formatar(valor: object) -> object:
    """Valores como uma planilha em português espera."""
    if isinstance(valor, bool):
        return "Sim" if valor else "Não"
    if isinstance(valor, (float, Decimal)):
        return str(valor).replace(".", ",")
    return valor


def montar_csv(conexao: Connection, filtros: Filtros) -> tuple[str, str]:
    """Devolve o nome do arquivo, com o período, e o conteúdo."""
    conferir_valores(conexao, filtros)
    periodo = limitar_periodo(filtros, periodo_dos_dados(conexao))
    arquivo = StringIO(newline="")
    escritor = csv.writer(arquivo, delimiter=";")
    escritor.writerow(repositorio.COLUNAS_CSV)
    for linha in repositorio.listar_para_csv(conexao, filtros, *periodo):
        escritor.writerow([formatar(valor) for valor in linha])
    return f"acidentes-rj-{periodo.inicio}-a-{periodo.fim}.csv", arquivo.getvalue()
