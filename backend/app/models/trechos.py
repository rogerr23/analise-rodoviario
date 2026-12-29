from datetime import date
from enum import IntEnum
from typing import Literal

from pydantic import BaseModel, Field

from app.models.filtros import Filtros, FiltrosSemData
from app.models.resumo import Totais

MINIMO_PADRAO = 30

Ordem = Literal["acidentes", "gravidade"]


class FiltrosRanking(Filtros):
    ordem: Ordem = "acidentes"
    minimo: int | None = Field(
        None,
        ge=1,
        description=f"Só com ordem=gravidade: mínimo de acidentes do trecho (padrão {MINIMO_PADRAO})",
    )


class Trecho(Totais):
    br: int
    km_inicial: int
    km_final: int


class Ranking(BaseModel):
    data_inicio: date
    data_fim: date
    ordem: Ordem
    minimo: int | None = Field(description="Nulo no ranking por acidentes, que não tem mínimo")
    fora_do_minimo: int = Field(description="Trechos com acidentes que não atingiram o mínimo")
    trechos: list[Trecho] = Field(description="Do primeiro ao último colocado")


class Meses(IntEnum):
    """Períodos que o analista pode escolher (D12)."""

    UM = 1
    TRES = 3
    SEIS = 6
    NOVE = 9
    DOZE = 12


class FiltrosVariacao(FiltrosSemData):
    """Sem datas: o período vem de `meses` e termina no último mês com dados."""

    meses: Meses = Meses.SEIS


class TrechoVariacao(BaseModel):
    br: int
    km_inicial: int
    km_final: int
    acidentes_antes: int = Field(description="Nos mesmos meses do ano anterior")
    acidentes: int
    diferenca: int
    variacao: float | None = Field(description="Em %; nula se antes não houve acidentes")
    destaque: bool = Field(description="Se a diferença passa da oscilação normal (D16)")


class VariacaoTrechos(BaseModel):
    data_inicio: date
    data_fim: date
    data_inicio_anterior: date
    data_fim_anterior: date
    minimo: int = Field(description="Acidentes somados nos dois períodos para comparar o trecho")
    comparados: int
    fora_do_minimo: int
    altas: list[TrechoVariacao] = Field(description="Da maior para a menor")
    quedas: list[TrechoVariacao] = Field(description="Da maior para a menor")
