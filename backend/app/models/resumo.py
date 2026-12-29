from datetime import date

from pydantic import BaseModel, Field, computed_field


class Totais(BaseModel):
    acidentes: int
    mortos: int
    feridos_graves: int
    acidentes_graves: int = Field(description="Com pelo menos um morto ou ferido grave")

    @computed_field(description="Nulo se não houver acidentes")
    @property
    def percentual_graves(self) -> float | None:
        return round(100 * self.acidentes_graves / self.acidentes, 1) if self.acidentes else None


class Variacao(BaseModel):
    """Em %, do período anterior para o pedido. Nula se o anterior for zero."""

    acidentes: float | None
    mortos: float | None
    feridos_graves: float | None


class Destaque(BaseModel):
    """Se a diferença passa da oscilação normal (D16). Não se aplica a mortos e feridos."""

    acidentes: bool
    acidentes_graves: bool


class Comparacao(BaseModel):
    data_inicio: date
    data_fim: date
    totais: Totais
    variacao: Variacao
    destaque: Destaque


class Resumo(BaseModel):
    data_inicio: date
    data_fim: date
    totais: Totais
    comparacoes: list[Comparacao] = Field(
        description="Mesmos meses de cada ano anterior com dados, do mais recente ao mais antigo"
    )
