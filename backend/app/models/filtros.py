from datetime import date

from pydantic import BaseModel, Field


class FiltrosDisponiveis(BaseModel):
    rodovias: list[int] = Field(description="BRs com acidentes no RJ, sem as não identificadas")
    data_inicio: date = Field(description="Data do primeiro acidente no banco")
    data_fim: date = Field(description="Data do último acidente no banco")
