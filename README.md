# Análise Rodoviária

Um painel para entender os acidentes nas rodovias federais do estado do Rio de Janeiro, feito com dados abertos da Polícia Rodoviária Federal (PRF).

> **Em construção.** Os dados de 2024 a 2026 já estão organizados e conferidos. A tela ainda está sendo desenvolvida.

## O que ele responde

- **O que aconteceu?** Como os acidentes evoluíram, onde se concentram, em que horários e por quais causas.
- **O que está acontecendo?** O que mudou no período mais recente e em quais trechos.

A ideia central é simples: **o trecho com mais acidentes não é necessariamente o mais grave.**

## O que os dados já mostram

De janeiro de 2024 a novembro de 2026, no RJ:

- **Quantidade não é gravidade.** A BR-116, entre os km 180 e 190, lidera em número de acidentes: 906, dos quais 18% tiveram mortos ou feridos graves. Na BR-101, entre os km 550 e 560, foram só 46, mas 59% deles foram graves.
- **Os acidentes à noite matam mais.** A noite tem 34% dos acidentes, mas 53% das mortes.
- **As motos aparecem cada vez mais.** De janeiro a novembro, estavam em 50% dos acidentes em 2024 e em 54% em 2026.

## O que terá na tela

- Situação do último mês e evolução ao longo do tempo
- Mapa dos acidentes
- Ranking dos trechos com mais acidentes e dos mais graves
- Detalhes de cada trecho: horários, causas e tipos de acidente
- Filtros, como rodovia, período, noite e moto
- Exportação dos dados filtrados

## Cuidados ao ler os números

- São só acidentes em rodovias federais registrados pela PRF. Ruas, avenidas e rodovias estaduais não entram.
- Mais acidentes não significa mais risco: uma via com mais tráfego tende a ter mais acidentes.
- Os dados de 2026 vão até novembro.
- Alguns registros têm o local informado de forma incorreta.
- As causas são as informadas pela PRF.

## Fonte

[Dados Abertos da PRF](https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf)

Quer rodar o projeto? O passo a passo está em [docs/arquitetura.md](docs/arquitetura.md).
