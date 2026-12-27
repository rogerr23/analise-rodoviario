# Análise Rodoviária

Um painel para entender os acidentes nas rodovias federais do estado do Rio de Janeiro, feito com dados abertos da Polícia Rodoviária Federal (PRF).

## O que ele responde

- **O que aconteceu?** Como os acidentes evoluíram, onde se concentram, em que horários e por quais causas.
- **O que está acontecendo?** O que mudou no período mais recente e em quais trechos.

A ideia central é simples: **o trecho com mais acidentes não é necessariamente o mais grave.**

## O que os dados já mostram

De janeiro de 2024 a novembro de 2026, no RJ:

- **Quantidade não é gravidade.** A BR-116, entre os km 180 e 190, lidera em número de acidentes: 906, dos quais 18% tiveram mortos ou feridos graves. Na BR-101, entre os km 550 e 560, foram só 46, mas 59% deles foram graves.
- **Os acidentes à noite matam mais.** A noite tem 34% dos acidentes, mas 53% das mortes.
- **As motos aparecem cada vez mais.** De janeiro a novembro, estavam em 50% dos acidentes em 2024 e em 54% em 2026.

## O que tem na tela

- **Situação atual:** o último mês comparado com o mesmo mês dos anos anteriores e os trechos que mais mudaram.
- **Mapa do RJ:** nos grupos de acidentes, o tamanho mostra a quantidade e a cor mostra a gravidade. Também há uma mancha de calor.
- **Ranking:** os trechos com mais acidentes e os mais graves, com a posição de cada um nas duas listas.
- **Painel do trecho:** horários, dias, causas, tipos de acidente e a posição entre os trechos do Brasil.
- **Evolução mensal:** acidentes, mortos e feridos graves.
- **Filtros:** rodovia, período, gravidade, noite, pedestre, moto e locais suspeitos.
- **Comparação e exportação:** os mesmos meses de outros anos, lado a lado, e os dados filtrados em CSV.

Há um tema claro e um escuro. Um trecho é uma faixa de 10 km de uma rodovia, e um acidente grave é o que teve pelo menos um morto ou ferido grave.

## Cuidados ao ler os números

- São só acidentes em rodovias federais registrados pela PRF. Ruas, avenidas e rodovias estaduais não entram.
- Mais acidentes não significa mais risco: uma via com mais tráfego tende a ter mais acidentes.
- Os dados de 2026 vão até novembro.
- Alguns registros têm o local informado de forma incorreta.
- As causas são as informadas pela PRF.

## Fonte

[Dados Abertos da PRF](https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf)

O fundo do mapa é do [OpenFreeMap](https://openfreemap.org/), com dados do OpenStreetMap, e o contorno do estado é do IBGE.

## Como rodar

Você precisa de Docker, Python 3.12 e Node.js 22.12 ou mais novo.

### Só na primeira vez

1. Baixe da PRF os arquivos de 2024, 2025 e 2026, por ocorrência (`datatran2024.csv`) e por pessoa (`acidentes2024.csv`), e coloque os seis em `data/raw/`.
2. Na raiz do projeto, prepare o banco e carregue os dados:

```bash
docker compose up -d --wait
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/alembic upgrade head
.venv/bin/python -m etl.carga 2024 2025 2026
```

3. Instale as dependências da tela, também a partir da raiz:

```bash
cd frontend
npm install
```

### No dia a dia

Com o Docker aberto, use dois terminais, os dois na raiz do projeto.

No primeiro, ligue o banco e a API:

```bash
docker compose up -d --wait
cd backend
.venv/bin/uvicorn app.main:app --reload
```

No segundo, ligue a tela:

```bash
cd frontend
npm run dev
```

Abra <http://localhost:5173>. As rotas da API podem ser testadas em <http://localhost:8000/docs>.

Para desligar, aperte `Ctrl + C` nos dois terminais e rode `docker compose stop` na raiz. Os dados continuam guardados.

## Para saber mais

- [Escopo e fases](docs/escopo.md)
- [Dados, regras e números de referência](docs/dados.md)
- [Arquitetura e API](docs/arquitetura.md)
