import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, make_url, text

from app.config import DATABASE_URL
from etl.carga import PASTA_PADRAO, carregar_ano

ANOS = [2024, 2025, 2026]


@pytest.fixture(scope="session")
def engine():
    """Banco separado, recriado a cada execução, com os três anos carregados."""
    if not all((PASTA_PADRAO / f"datatran{ano}.csv").exists() for ano in ANOS):
        pytest.skip("CSVs da PRF ausentes em data/raw")

    url = make_url(DATABASE_URL)
    url_teste = url.set(database="analise_teste")
    admin = create_engine(url, isolation_level="AUTOCOMMIT")
    with admin.connect() as conexao:
        conexao.execute(text("DROP DATABASE IF EXISTS analise_teste WITH (FORCE)"))
        conexao.execute(text("CREATE DATABASE analise_teste"))
    admin.dispose()

    config = Config("alembic.ini")
    config.set_main_option("sqlalchemy.url", url_teste.render_as_string(hide_password=False))
    command.upgrade(config, "head")

    engine = create_engine(url_teste)
    for ano in ANOS:
        carregar_ano(engine, ano)
    yield engine
    engine.dispose()
