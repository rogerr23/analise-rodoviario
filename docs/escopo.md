# Escopo e fases

## Entra no MVP
- **Situação atual:** último mês com dados, comparado com o mesmo mês dos anos anteriores. Inclui os trechos que mais mudaram nesse mês.
- **Histórico:** evolução mensal de acidentes, mortos e feridos graves.
- **O que mudou:** trechos com maior alta e maior queda, com número mínimo de casos para não destacar oscilação pequena. O analista escolhe o período: 1, 3, 6, 9 ou 12 meses (padrão 6).
- Exportar em CSV o que está filtrado.
- Mapa do RJ com pontos agrupados e mancha de calor.
- Ranking de trechos com dois modos: mais acidentes e mais graves, este com mínimo de acidentes ajustável (padrão 30).
- Painel do trecho: hora, dia da semana, causa, tipo de acidente, tipo de pista e clima.
- Filtros: rodovia, período, gravidade, noite, atropelamento de pedestre, moto e ocultar locais suspeitos. O período não altera a situação atual; os outros valem para tudo.
- Comparação entre dois períodos com os mesmos meses.
- Posição do trecho em relação ao Brasil (depende de D1).

## Fica fora do MVP
- Login, IA, previsão, tempo real, Redis, filas e microfrontend.
- Seletor de outros estados.
- Rodovias estaduais: não encontramos base aberta com o ponto exato.

## Depois do MVP
1. **Vítimas:** perfil das vítimas, com o arquivo por pessoa (ver D11).
2. **Risco ajustado pelo tráfego:** acidentes por milhão de veículos, com o volume dos pedágios da ANTT. Começar por uma rodovia. Este é o maior diferencial do projeto.
3. Anos de 2017 a 2023.
4. Dados do ISP-RJ e da ANTT, com cuidado para não contar o mesmo acidente duas vezes.
5. Outros estados.

## Fases

### Fase 1: carga
- [x] Docker Compose com PostgreSQL e migração inicial.
- [x] Script que lê, valida, transforma e grava um ano.
- [x] Relatório da carga: linhas lidas, gravadas, rejeitadas e suspeitas.

**Pronto quando:** os totais de [dados.md](dados.md) batem, e rodar a carga duas vezes não muda nenhuma contagem.

### Fase 2: API
- [x] Base do FastAPI, com conexão ao banco e filtros comuns em um lugar só.
- [x] Rotas de [arquitetura.md](arquitetura.md), com filtros. Todas leem de `acidentes_rj`, menos a comparação com o Brasil.
- [x] Testes só do essencial: rankings e resumo contra [dados.md](dados.md), filtros de moto e de locais suspeitos, e nenhum dado de outro estado.
- [x] Erro claro para filtro inválido.

**Pronto quando:** os testes passam e as rotas podem ser usadas pela documentação do FastAPI.

### Fase 3: tela
- [x] Base do frontend: ligação com a API, dois temas e estrutura da tela.
- [x] Situação atual e trechos que mais mudaram, no mês e na tendência.
- [x] Evolução mensal.
- [x] Mapa com pontos agrupados e mancha de calor.
- [x] Ranking com os dois modos.
- [x] Painel do trecho: clicar em um trecho move o mapa e abre o painel.
- [x] Filtros, comparação de períodos e exportação em CSV.
- [x] Estados de carregando, vazio e erro.
- [x] Limitações dos dados visíveis na tela.
- [ ] Teste de um minuto com alguém que nunca viu o projeto.

**Pronto quando:** um analista que nunca viu o projeto responde, em até um minuto, se o último mês piorou e qual trecho mais contribuiu.

### Fase 4: publicação
- [ ] README com imagens, fonte dos dados, limitações e três descobertas.
- [ ] Testes rodando no GitHub Actions.
- [ ] Projeto sobe com um comando.

**Pronto quando:** outra pessoa clona o repositório e roda seguindo só o README.

## Limitações que o produto deve mostrar

- Só rodovias federais, e só acidentes registrados pela PRF.
- Sem ajuste por volume de tráfego no MVP.
- 2026 incompleto.
- Alguns registros têm km, rodovia ou coordenada incoerentes.
- A causa é a informada no registro da PRF, não uma conclusão deste projeto.
