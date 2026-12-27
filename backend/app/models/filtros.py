from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class FiltrosSemData(BaseModel):
    """Filtros comuns às rotas. O que não for informado não filtra nada."""

    # Um nome errado vira erro; ignorado, devolveria números sem o filtro pedido.
    model_config = ConfigDict(extra="forbid")

    br: int | None = Field(None, description="Número da rodovia, como 101")
    grave: bool | None = Field(None, description="Com pelo menos um morto ou ferido grave")
    fase_dia: Literal["Amanhecer", "Pleno dia", "Anoitecer", "Plena Noite"] | None = None
    tipo_acidente: str | None = Field(None, description="Como na PRF: Atropelamento de Pedestre")
    moto: bool | None = Field(None, description="Com moto, motoneta ou ciclomotor envolvido")
    ocultar_suspeitos: bool = Field(False, description="Tira os locais incoerentes da conta")


class Filtros(FiltrosSemData):
    data_inicio: date | None = None
    data_fim: date | None = None


class FiltrosDisponiveis(BaseModel):
    rodovias: list[int] = Field(description="BRs com acidentes no RJ, sem as não identificadas")
    data_inicio: date = Field(description="Data do primeiro acidente no banco")
    data_fim: date = Field(description="Data do último acidente no banco")
