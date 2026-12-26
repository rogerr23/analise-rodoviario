# Análise Rodoviária

Dashboard de acidentes nas rodovias federais do RJ, com dados abertos da PRF, para um analista.

**Perguntas que o produto responde:**
1. **O que aconteceu?** Como os acidentes evoluíram, onde se concentram, em que horário e por quais causas.
2. **O que está acontecendo?** O que mudou no último mês publicado pela PRF em relação ao histórico, e em quais trechos. Não é tempo real: a tela sempre mostra até que data vão os dados.

**Ideia central:** o trecho com mais acidentes não é necessariamente o mais grave. A tela precisa deixar essa diferença clara.

## Documentos

- [docs/decisoes.md](docs/decisoes.md): decisões tomadas e pendentes (D0 a D12).
- [docs/escopo.md](docs/escopo.md): o que entra, fases e limitações.
- [docs/dados.md](docs/dados.md): arquivos da PRF, regras e números de referência.
- [docs/arquitetura.md](docs/arquitetura.md): stack, pastas, banco e API.

## Como trabalhar

1. Leia os documentos acima antes de escrever código.
2. Debata comigo as decisões pendentes, uma de cada vez, e registre a resposta em `docs/decisoes.md`. D1 a D4 e D11 vêm antes da Fase 1.
3. Trabalhe em **uma fase por vez**. Antes, mostre um plano curto. Ao terminar, pare e espere meu ok.
4. Quero entender o que está sendo feito. Ao fim de cada fase, explique as decisões principais e me faça 2 ou 3 perguntas para eu conferir se entendi.
5. Não adicione biblioteca, serviço ou funcionalidade fora do escopo sem perguntar.
6. Se um número não bater com `docs/dados.md`, pare e investigue. Não ajuste o teste para passar.
7. Commits no padrão Conventional Commits. Branches em kebab-case. Commits e branches em inglês; documentação e interface em português.
8. Não use código, dados ou telas de projetos do meu trabalho.
9. Teste só o que é importante: o que evita dado errado ou garante que a API funciona. Não teste tudo.
