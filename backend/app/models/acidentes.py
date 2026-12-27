"""Formato GeoJSON, que o MapLibre lê direto."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class Ponto(BaseModel):
    type: Literal["Point"] = "Point"
    coordinates: tuple[float, float] = Field(description="Longitude e latitude, nesta ordem")


class DadosDoPonto(BaseModel):
    id: int
    data: date
    br: int
    km: float
    tipo_acidente: str | None
    mortos: int
    feridos_graves: int
    grave: bool
    local_suspeito: bool = Field(description="O local informado pela PRF é incoerente")


class Acidente(BaseModel):
    type: Literal["Feature"] = "Feature"
    geometry: Ponto
    properties: DadosDoPonto


class Mapa(BaseModel):
    type: Literal["FeatureCollection"] = "FeatureCollection"
    features: list[Acidente]
