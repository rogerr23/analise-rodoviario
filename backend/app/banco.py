from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy import Connection, create_engine

from app.config import DATABASE_URL

engine = create_engine(DATABASE_URL)


def abrir_conexao() -> Iterator[Connection]:
    """Uma conexão por requisição, devolvida ao final."""
    with engine.connect() as conexao:
        yield conexao


Conexao = Annotated[Connection, Depends(abrir_conexao)]
