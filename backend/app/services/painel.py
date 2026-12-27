from sqlalchemy import Connection

from app.erros import FiltroInvalido, TrechoInexistente
from app.models.filtros import Filtros
from app.models.painel import Painel, PorHora, PorValor, PosicaoBrasil
from app.models.resumo import Totais
from app.models.trechos import MINIMO_PADRAO
from app.repositories import painel as repositorio
from app.services.filtros import (
    Periodo, conferir_valores, limitar_periodo, periodo_dos_dados,
)
from app.services.trechos import TAMANHO_TRECHO_KM

DIAS_SEMANA = [
    "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado",
    "domingo",
]


def calcular_posicao(
    conexao: Connection, filtros: Filtros, periodo: Periodo, totais: Totais
) -> PosicaoBrasil:
    """`filtros` não pode ter `br`: a comparação é com os trechos de todas as rodovias."""
    trechos = repositorio.contar_trechos_do_brasil(conexao, filtros, *periodo)
    no_minimo = [t for t in trechos if t.acidentes >= MINIMO_PADRAO]
    acidentes, graves = totais.acidentes, totais.acidentes_graves

    posicao_acidentes = posicao_gravidade = None
    if acidentes:
        posicao_acidentes = 1 + sum(t.acidentes > acidentes for t in trechos)
    if acidentes >= MINIMO_PADRAO and filtros.grave is None:
        # Compara as frações multiplicando em cruz, sem arredondar.
        posicao_gravidade = 1 + sum(
            t.acidentes_graves * acidentes > graves * t.acidentes for t in no_minimo
        )
    return PosicaoBrasil(
        acidentes=posicao_acidentes,
        trechos=len(trechos),
        gravidade=posicao_gravidade,
        trechos_no_minimo=len(no_minimo),
        minimo=MINIMO_PADRAO,
    )


def montar_painel(conexao: Connection, br: int, km_inicial: int, filtros: Filtros) -> Painel:
    if filtros.br is not None:
        raise FiltroInvalido("br", "A rodovia já vem do endereço da rota.")
    conferir_valores(conexao, filtros)
    dados = periodo_dos_dados(conexao)
    if not repositorio.existe_trecho(conexao, br, km_inicial):
        raise TrechoInexistente
    periodo = limitar_periodo(filtros, dados)
    do_trecho = filtros.model_copy(update={"br": br})

    linha = repositorio.somar_trecho(conexao, do_trecho, *periodo, km_inicial)
    totais = Totais(**{campo: linha[campo] for campo in Totais.model_fields})

    def contar(coluna: repositorio.Coluna) -> dict:
        linhas = repositorio.contar_por(conexao, coluna, do_trecho, *periodo, km_inicial)
        return {
            t.valor: {"acidentes": t.acidentes, "acidentes_graves": t.acidentes_graves}
            for t in linhas
        }

    def listar(coluna: repositorio.Coluna) -> list[PorValor]:
        return [
            PorValor(valor=valor or "Não informado", **contas)
            for valor, contas in contar(coluna).items()
        ]

    # Horas e dias sem acidentes entram com zero, para o gráfico não pular nenhum.
    zerado = {"acidentes": 0, "acidentes_graves": 0}
    horas, dias = contar("extract(hour FROM horario)::int"), contar("dia_semana")

    return Painel(
        br=br,
        km_inicial=km_inicial,
        km_final=km_inicial + TAMANHO_TRECHO_KM,
        data_inicio=periodo.inicio,
        data_fim=periodo.fim,
        totais=totais,
        locais_suspeitos=linha["locais_suspeitos"],
        posicao_brasil=calcular_posicao(conexao, filtros, periodo, totais),
        por_hora=[PorHora(hora=h, **horas.get(h, zerado)) for h in range(24)],
        por_dia_semana=[PorValor(valor=d, **dias.get(d, zerado)) for d in DIAS_SEMANA],
        por_causa=listar("causa_acidente"),
        por_tipo_acidente=listar("tipo_acidente"),
        por_tipo_pista=listar("tipo_pista"),
        por_clima=listar("condicao_meteorologica"),
    )
