from datetime import date

from pydantic import BaseModel, Field

from app.models.resumo import Totais


class Mes(Totais):
    mes: date = Field(description="Primeiro dia do mês")


class SerieMensal(BaseModel):
    data_inicio: date
    data_fim: date
    meses: list[Mes]
