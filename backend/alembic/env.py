from alembic import context
from sqlalchemy import create_engine

from app.config import DATABASE_URL

# Os testes informam outra URL por aqui; no uso normal vale a do app.
url = context.config.get_main_option("sqlalchemy.url") or DATABASE_URL

with create_engine(url).connect() as conexao:
    context.configure(connection=conexao)
    with context.begin_transaction():
        context.run_migrations()
