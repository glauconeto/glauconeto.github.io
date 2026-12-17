# Pensamentos de Glauco Neto

Meu blog: <https://glauconeto.github.io>. Feito com [Astro](https://astro.build)
e o tema [Sumi](https://github.com/kpab/astro-sumi), de kpab (licença MIT).

## Rodar no computador

Precisa do Node 22.12 ou mais novo.

```shell
npm install
npm run dev      # abre em http://localhost:4321, com os rascunhos
npm run build    # gera o site em dist/
```

## Escrever um texto

Crie um arquivo em `src/content/posts/`, com a data no nome:
`2026-12-16-Meu-Texto.md` vira `/posts/Meu-Texto/`.

```markdown
---
title: "Meu texto"
date: 2026-12-16 20:45:00 -0300
tags: [reflexão, filmes]
---

Primeiro parágrafo.

Segundo parágrafo, separado por uma linha em branco.
```

Com `draft: true` no cabeçalho, o texto só aparece no `npm run dev`.
`description` é opcional: sem ela, as listas mostram o começo do texto.

## Importar DOCX, ODT ou PDF

```shell
npm run importar -- "texto.odt" --titulo "Meu texto" --tags "reflexão, filmes"
```

Cria um rascunho em `src/content/posts/`. Revise e apague a linha `draft: true`
para publicar. ODT precisa do LibreOffice instalado. Prefira ODT ou DOCX: o PDF
perde negrito, links e alguns parágrafos.

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Nome, menu, redes, tema padrão, animação | `src/config.ts` |
| Página "Sobre" | `src/content/sobre.md` |
| Cores e fontes | `src/styles/tokens.css` |

O site é publicado sozinho a cada push na `main`.
