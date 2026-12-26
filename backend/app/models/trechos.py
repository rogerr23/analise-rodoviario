from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.models.filtros import Filtros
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
