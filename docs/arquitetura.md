# Arquitetura

- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy, Alembic, pytest.
- **Carga:** pandas, em script de linha de comando.
- **Banco:** PostgreSQL.
- **Frontend:** React, TypeScript, Vite, TanStack Query, MapLibre e Recharts.
- **Ambiente:** Docker Compose.

O MapLibre já faz agrupamento e mancha de calor, o que basta para os cerca de 19 mil pontos do RJ.

O fundo do mapa vem do [OpenFreeMap](https://openfreemap.org/), sem chave: estilo `positron` no tema claro e `fiord` no escuro. O contorno do RJ vem da [API de malhas do IBGE](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3) e fica salvo no frontend.

```text
analise-rodoviario-rj/
├── CLAUDE.md
├── README.md
├── docs/
├── docker-compose.yml
├── data/raw/            # CSVs originais, fora do Git
├── backend/
│   ├── app/
│   │   ├── api/         # rotas
│   │   ├── services/    # regras: trecho, gravidade, comparação
│   │   ├── repositories/# consultas SQL
│   │   └── models/
│   ├── etl/             # leitura, validação e carga
│   ├── alembic/
│   └── tests/
└── frontend/src/
    ├── features/        # um bloco da tela por pasta: situação, mapa, ranking, trecho
    ├── componentes/     # partes comuns: cabeçalho, bloco e estados
    ├── tema/            # claro e escuro
    └── api/             # único lugar que chama a API
```

## Modelo inicial
- `acidentes`: uma linha por acidente, com `id` da PRF como chave primária, colunas da origem e campos calculados.
- `acidentes_rj`: view de `acidentes` só com o RJ, lida pela API (ver D1).
- `veiculos` e `pessoas`: só quando entrar o perfil das vítimas. Moto já está resumida em colunas de `acidentes`.
- `cargas`: uma linha por carga de um ano, com o nome e o hash dos dois arquivos, linhas lidas, gravadas e rejeitadas, e data.
- Índices: `(uf, br, trecho_km_inicial)` e `(uf, data)`. Uso confirmado com `EXPLAIN ANALYZE` nas consultas por trecho e por período do RJ.

## API inicial
| Rota | Retorno |
|---|---|
| `GET /resumo` | totais e variação entre períodos |
| `GET /acidentes/mapa` | pontos em GeoJSON, só com os campos do mapa |
| `GET /trechos?ordem=acidentes` ou `ordem=gravidade` | ranking |
| `GET /trechos/{br}/{km_inicial}` | dados do painel, com a posição do trecho em relação ao Brasil |
| `GET /serie-mensal` | evolução por mês |
| `GET /trechos/variacao?meses=6` | trechos com maior alta e queda; `meses` aceita 1, 3, 6, 9 ou 12 (padrão 6) |
| `GET /filtros` | rodovias e período disponíveis, com a data do último dado |
| `GET /acidentes/exportar` | CSV com os filtros aplicados |

Filtros comuns: `br`, `data_inicio`, `data_fim`, `grave`, `fase_dia`, `tipo_acidente`, `moto` e `ocultar_suspeitos`. O ranking de gravidade recebe também `minimo` (padrão 30). No MVP, a API fixa `uf = RJ`.

Um filtro inválido, ou com nome desconhecido, devolve 422 com o campo e a mensagem em português.

`/resumo` sem datas usa o último mês com dados. O período é cortado no que existe no banco e comparado com os mesmos meses de cada ano anterior. Se o ano anterior não estiver inteiro no banco, ou o período passar de 12 meses, não há comparação.

`/serie-mensal` sem datas traz todos os meses do banco. Meses sem acidentes aparecem com zero. Se o período começar ou terminar no meio de um mês, esse mês conta só os dias pedidos.

`/trechos` sem datas usa todo o período do banco, deixa de fora `br = 0` e traz todos os trechos, já em ordem. `minimo` só é aceito com `ordem=gravidade`, e a resposta diz quantos trechos ficaram fora dele. Empates: por acidentes, vem antes o que tem mais graves; por gravidade, o que tem mais acidentes.

`/trechos/variacao` compara os últimos `meses` com dados com os mesmos meses do ano anterior, exige 20 acidentes somados nos dois períodos e ordena pela diferença em número de acidentes. Não aceita `data_inicio` e `data_fim`, porque o período vem de `meses`. Trechos sem mudança contam em `comparados`, mas não aparecem nas listas.

`destaque` diz se a diferença passa da oscilação normal (D16). Em `/trechos/variacao`, vem em cada trecho; em `/resumo`, vem em cada comparação, para `acidentes` e `acidentes_graves`. A regra fica só no backend, e a tela apenas lê o resultado.

`/trechos/{br}/{km_inicial}` devolve 404 se o trecho não tem acidentes no banco. A posição no Brasil usa os mesmos filtros nos dois lados e compara com os trechos de todas as UFs, sem `br = 0`. A posição por gravidade só considera trechos com 30 acidentes ou mais. Empatados têm a mesma posição.

`/acidentes/mapa` e `/acidentes/exportar` sem datas trazem todo o período do banco, inclusive `br = 0`, e informam `local_suspeito` em cada acidente. O CSV usa `;`, vírgula decimal e UTF-8 com BOM, para abrir direto no Excel em português.

## Rodar a API

Depois da carga, na pasta `backend`:

```bash
.venv/bin/uvicorn app.main:app --reload
```

As rotas podem ser testadas em <http://localhost:8000/docs>.

## Rodar a tela

Com a API ligada, na pasta `frontend`:

```bash
npm install
npm run dev
```

A tela abre em <http://localhost:5173>. Ela chama `/api`, e o Vite repassa para a API na porta 8000, por isso o backend não precisa de CORS.

## Rodar a carga

Na raiz do projeto, com o Docker aberto e os CSVs em `data/raw/`:

```bash
docker compose up -d --wait
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/alembic upgrade head
.venv/bin/python -m etl.carga 2024 2025 2026
.venv/bin/pytest
```

Para atualizar um ano, troque os dois arquivos dele e rode a carga só com esse ano. Os testes usam um banco separado, `analise_teste`.
