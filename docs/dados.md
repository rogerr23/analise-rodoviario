# Dados

**Fonte:** [Dados Abertos da PRF](https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf).

**Arquivos em mãos:** por ocorrência e por pessoa, de 2024, 2025 e 2026 (até 30/11/2026), em `data/raw/`, fora do Git.

| Arquivo | Uma linha é | Linhas no RJ (2025 / 2026) | Uso |
|---|---|---|---|
| `datatranAAAA.csv` | um acidente | 6.428 / 6.104 | MVP: totais, mapa e trechos |
| `acidentesAAAA.csv` | uma pessoa, ou um veículo sem pessoa | 15.870 / 15.361 | MVP: moto; depois: perfil das vítimas |
| `acidentesAAAA_todas_causas_tipos.csv` | uma pessoa, repetida para cada causa e tipo | 31.474 / 34.878 | por último: causas secundárias |

Os três têm exatamente os mesmos `id` de acidente em cada ano, então podem ser ligados por ele. **Não são acidentes a mais.**

## Regras para os arquivos por pessoa
- `pesid = 0` (no de todas as causas, `NA`) é linha sem pessoa, quase sempre semirreboque. São 1.168 no RJ. Excluir ao contar pessoas.
- Fora esses casos, `pesid` é único no `acidentesAAAA.csv`.
- No arquivo de todas as causas, **nunca somar mortos ou feridos**: as linhas com óbito no RJ são 1.852, para 662 mortes reais. Usar só pares distintos de `id` e causa, ou `id` e tipo.
- `causa_principal = "Sim"` marca uma única causa por acidente, igual à do arquivo por ocorrência.
- `idade = 0` ou `NA` significa não informada na maioria dos casos. Mostrar como "não informada".
- São registros de pessoas, mesmo sem nome. Publicar só dados agregados, sem idade e sexo ao lado do local e horário exatos.

## Formato
| Item | Valor |
|---|---|
| Codificação | latin1 |
| Separador | `;` |
| Quebra de linha | CRLF |
| Decimal | vírgula em `km`, `latitude` e `longitude` |
| Data | `AAAA-MM-DD` |
| Valor ausente | texto `NA` |
| Colunas | 30, iguais nos dois anos |

Os arquivos por ocorrência e por pessoa de 2024, 2025 e 2026 foram conferidos em 26/12/2026 e têm o mesmo formato em todos os anos (30 e 35 colunas). Os de 2017 a 2023 ainda não foram conferidos.

**Atenção ao `id`:** dois acidentes do PR vêm em notação científica, `6e+05` (2024) e `8e+05` (2026). Converter para 600000 e 800000, nos dois tipos de arquivo.

## Colunas do arquivo por ocorrência
`id`, `data_inversa`, `dia_semana`, `horario`, `uf`, `br`, `km`, `municipio`, `causa_acidente`, `tipo_acidente`, `classificacao_acidente`, `fase_dia`, `sentido_via`, `condicao_metereologica`, `tipo_pista`, `tracado_via`, `uso_solo`, `pessoas`, `mortos`, `feridos_leves`, `feridos_graves`, `ilesos`, `ignorados`, `feridos`, `veiculos`, `latitude`, `longitude`, `regional`, `delegacia`, `uop`

`condicao_metereologica` está escrita assim na origem. No banco, usar `condicao_meteorologica`.

## Campos calculados
| Campo | Regra |
|---|---|
| `trecho_km_inicial` | `floor(km / 10) * 10` (ver D5) |
| `acidente_grave` | `mortos > 0` ou `feridos_graves > 0` (ver D6) |
| `local_suspeito` | coordenada a mais de 10 km da mediana dos acidentes da mesma BR, até 2 km antes ou depois no km, com pelo menos 6 registros na comparação |
| `tem_moto`, `mortos_moto`, `feridos_graves_moto` | resumo do arquivo por pessoa: há moto no acidente, e quantos ocupantes de moto morreram ou ficaram gravemente feridos |

Em `local_suspeito`, a comparação é dentro da mesma UF, inclui o próprio acidente, ignora `br = 0` e usa 111 km por grau. Assim dá 450 no RJ com 2025 e 2026. Como a mediana usa todos os anos do banco, com 2024 carregado são 512: 49 em 2024, 285 em 2025 e 178 em 2026. O salto a partir de 2025 ainda não foi explicado.

## Cuidados
- `br = 0` significa rodovia não identificada. São 37 casos no RJ: contam no total, mas não no ranking.
- `feridos` já é a soma de leves e graves. Não somar de novo.
- 2026 está incompleto. Comparar sempre os mesmos meses.
- Mortes por trecho são poucas: a mediana no RJ é 3 em 23 meses. Não tirar conclusão de diferenças pequenas.
- Contagem não é risco. Uma via com mais tráfego tende a ter mais acidentes. Dizer isso na tela.

## Números de referência

Calculados a partir dos dois arquivos. Usar como testes da carga e da API. Se a PRF republicar os arquivos, os valores podem mudar; por isso, guardar os arquivos originais.

### Totais
| Recorte | Acidentes | Mortos |
|---|---|---|
| Brasil 2025 | 72.529 | 6.043 |
| Brasil 2026, jan a nov | 67.389 | 5.612 |
| RJ 2025 | 6.428 | 330 |
| RJ 2026, jan a nov | 6.104 | 332 |
| RJ, os dois arquivos | 12.532 | 662 |

### Janeiro a novembro, 2025 contra 2026
| Recorte | Acidentes | Mortos |
|---|---|---|
| RJ | 5.754 → 6.104 (+6,1%) | 304 → 332 (+9,2%) |
| Brasil | 65.741 → 67.389 (+2,5%) | 5.471 → 5.612 (+2,6%) |

### RJ, trechos com mais acidentes
| BR | Km | Acidentes | Mortos | Graves |
|---|---|---|---|---|
| 116 | 180 a 190 | 624 | 26 | 17,0% |
| 116 | 170 a 180 | 561 | 19 | 17,5% |
| 040 | 110 a 120 | 511 | 13 | 14,5% |
| 101 | 320 a 330 | 485 | 13 | 11,3% |
| 101 | 310 a 320 | 411 | 12 | 12,4% |

### RJ, trechos mais graves (mínimo de 50 acidentes)
| BR | Km | Acidentes | Mortos | Graves |
|---|---|---|---|---|
| 101 | 450 a 460 | 51 | 6 | 41,2% |
| 393 | 250 a 260 | 50 | 7 | 36,0% |
| 101 | 400 a 410 | 119 | 20 | 31,9% |
| 040 | 50 a 60 | 80 | 8 | 31,2% |
| 101 | 410 a 420 | 90 | 4 | 31,1% |

### RJ, variação por trecho
Calculado em 26/12/2026 direto dos CSVs. Período até novembro de 2026 contra os mesmos meses do ano anterior, sem `br = 0` e com pelo menos 20 acidentes somados.

| Meses | Trechos com acidentes | Comparados | Altas | Quedas |
|---|---|---|---|---|
| 1 | 144 | 14 | 4 | 9 |
| 3 | 159 | 54 | 30 | 20 |
| 6 | 167 | 89 | 49 | 38 |
| 9 | 169 | 101 | 53 | 43 |
| 12 | 169 | 119 | 69 | 47 |

Maiores mudanças em 6 meses (junho a novembro):

| BR | Km | 2025 | 2026 | Diferença |
|---|---|---|---|---|
| 116 | 180 a 190 | 148 | 192 | +44 |
| 116 | 170 a 180 | 140 | 178 | +38 |
| 101 | 290 a 300 | 64 | 92 | +28 |
| 040 | 100 a 110 | 105 | 82 | -23 |
| 116 | 110 a 120 | 35 | 19 | -16 |
| 116 | 280 a 290 | 39 | 23 | -16 |

### Posição de trechos do RJ no Brasil
Calculado em 26/12/2026 direto dos CSVs, de janeiro de 2024 a novembro de 2026, sem `br = 0`. São 6.244 trechos no país, 1.653 com pelo menos 30 acidentes.

| BR | Km | Acidentes | Graves | Posição por acidentes | Posição por gravidade |
|---|---|---|---|---|---|
| 116 | 180 a 190 | 906 | 161 | 5 | 1.420 |
| 101 | 450 a 460 | 74 | 32 | 635 | 163 |
| 101 | 550 a 560 | 46 | 27 | 1.085 | 18 |

### Outros achados do RJ
- `fase_dia = "Plena Noite"`: 34% dos acidentes e 54% das mortes.
- `tipo_acidente = "Atropelamento de Pedestre"`: 5% dos acidentes e 27% das mortes.

### Dos arquivos por pessoa e de todas as causas (RJ, 2025 e 2026)
- 30.063 pessoas envolvidas.
- Moto, motoneta ou ciclomotor aparece em 54% dos acidentes. Seus ocupantes são 33% dos mortos.
- Pedestres são 168 dos 662 mortos (25%). O número difere do tipo "Atropelamento de Pedestre" porque aqui a conta é pela pessoa, não pelo acidente.
- 21% dos acidentes têm mais de uma causa registrada.
- "Velocidade Incompatível" é a causa principal em 520 acidentes, mas aparece em 840 quando entram as secundárias.

### Moto no RJ, janeiro a novembro
Moto = `tipo_veiculo` igual a Motocicleta, Motoneta ou Ciclomotor. Mortos = ocupantes de moto.

| Ano | Acidentes | Com moto | Proporção | Mortos em moto |
|---|---|---|---|---|
| 2024 | 5.800 | 2.914 | 50,2% | 117 |
| 2025 | 5.754 | 3.096 | 53,8% | 78 |
| 2026 | 6.104 | 3.320 | 54,4% | 131 |

### 2024 (calculado em 26/12/2026)
| Recorte | Acidentes | Mortos |
|---|---|---|
| Brasil, ano completo | 73.202 | 6.163 |
| Brasil, jan a nov | 66.600 | 5.531 |
| RJ, ano completo | 6.393 | 333 |
| RJ, jan a nov | 5.800 | 290 |
