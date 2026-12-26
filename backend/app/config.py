import os

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql+psycopg://analise:analise@localhost:5432/analise"
)
