from datetime import date

from pydantic import BaseModel, Field

from app.models.resumo import Totais


class PorHora(BaseModel):
    hora: int = Field(description="De 0 a 23; 7 vai das 7h às 7h59")
    acidentes: int
    acidentes_graves: int


class PorValor(BaseModel):
    valor: str
    acidentes: int
    acidentes_graves: int


class PosicaoBrasil(BaseModel):
    """1 é o trecho com mais acidentes, ou o mais grave. Empatados têm a mesma posição."""

    acidentes: int | None = Field(description="Nula se não houver acidentes com estes filtros")
    trechos: int = Field(description="Trechos do Brasil com acidentes, com os mesmos filtros")
    gravidade: int | None = Field(
        description="Nula abaixo do mínimo ou com o filtro `grave`, que iguala todos os trechos"
    )
    trechos_no_minimo: int = Field(description="Trechos do Brasil que atingem o mínimo")
    minimo: int


class Painel(BaseModel):
    br: int
    km_inicial: int
    km_final: int
    data_inicio: date
    data_fim: date
    totais: Totais
    locais_suspeitos: int = Field(description="Acidentes da conta com local incoerente")
    posicao_brasil: PosicaoBrasil
    por_hora: list[PorHora]
    por_dia_semana: list[PorValor] = Field(description="De segunda a domingo")
    por_causa: list[PorValor]
    por_tipo_acidente: list[PorValor]
    por_tipo_pista: list[PorValor]
    por_clima: list[PorValor]
