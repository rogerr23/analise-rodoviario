"""Tabelas acidentes e cargas, e view acidentes_rj."""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.create_table(
        "acidentes",
        sa.Column("id", sa.BigInteger, primary_key=True, autoincrement=False),
        sa.Column("data", sa.Date, nullable=False),
        sa.Column("dia_semana", sa.Text),
        sa.Column("horario", sa.Time, nullable=False),
        sa.Column("uf", sa.String(2), nullable=False),
        sa.Column("br", sa.SmallInteger, nullable=False),
        sa.Column("km", sa.Numeric(7, 3), nullable=False),
        sa.Column("municipio", sa.Text),
        sa.Column("causa_acidente", sa.Text),
        sa.Column("tipo_acidente", sa.Text),
        sa.Column("classificacao_acidente", sa.Text),
        sa.Column("fase_dia", sa.Text),
        sa.Column("sentido_via", sa.Text),
        sa.Column("condicao_meteorologica", sa.Text),
        sa.Column("tipo_pista", sa.Text),
        sa.Column("tracado_via", sa.Text),
        sa.Column("uso_solo", sa.Text),
        sa.Column("pessoas", sa.Integer, nullable=False),
        sa.Column("mortos", sa.Integer, nullable=False),
        sa.Column("feridos_leves", sa.Integer, nullable=False),
        sa.Column("feridos_graves", sa.Integer, nullable=False),
        sa.Column("ilesos", sa.Integer, nullable=False),
        sa.Column("ignorados", sa.Integer, nullable=False),
        sa.Column("feridos", sa.Integer, nullable=False),
        sa.Column("veiculos", sa.Integer, nullable=False),
        sa.Column("latitude", sa.Double, nullable=False),
        sa.Column("longitude", sa.Double, nullable=False),
        sa.Column("regional", sa.Text),
        sa.Column("delegacia", sa.Text),
        sa.Column("uop", sa.Text),
        # Calculados na carga
        sa.Column("trecho_km_inicial", sa.Integer, nullable=False),
        sa.Column("acidente_grave", sa.Boolean, nullable=False),
        sa.Column("local_suspeito", sa.Boolean, nullable=False, server_default=sa.false()),
        # Resumo do arquivo por pessoa
        sa.Column("tem_moto", sa.Boolean, nullable=False),
        sa.Column("mortos_moto", sa.Integer, nullable=False),
        sa.Column("feridos_graves_moto", sa.Integer, nullable=False),
    )
    op.create_index("ix_acidentes_trecho", "acidentes", ["uf", "br", "trecho_km_inicial"])
    op.create_index("ix_acidentes_uf_data", "acidentes", ["uf", "data"])

    op.create_table(
        "cargas",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("ano", sa.SmallInteger, nullable=False),
        sa.Column("arquivo_ocorrencias", sa.Text, nullable=False),
        sa.Column("sha256_ocorrencias", sa.String(64), nullable=False),
        sa.Column("arquivo_pessoas", sa.Text, nullable=False),
        sa.Column("sha256_pessoas", sa.String(64), nullable=False),
        sa.Column("linhas_lidas", sa.Integer, nullable=False),
        sa.Column("linhas_gravadas", sa.Integer, nullable=False),
        sa.Column("linhas_rejeitadas", sa.Integer, nullable=False),
        sa.Column("carregado_em", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )

    op.execute("CREATE VIEW acidentes_rj AS SELECT * FROM acidentes WHERE uf = 'RJ'")


def downgrade() -> None:
    op.execute("DROP VIEW acidentes_rj")
    op.drop_table("cargas")
    op.drop_table("acidentes")
