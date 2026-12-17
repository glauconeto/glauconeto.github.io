#!/usr/bin/env node
// Converte um DOCX, ODT ou PDF em rascunho do blog.
//   npm run importar -- ~/Documentos/texto.odt
//   npm run importar -- texto.docx --titulo "Meu título" --tags "reflexão, filmes"
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import mammoth from "mammoth";
import TurndownService from "turndown";

const POSTS = fileURLToPath(new URL("../src/content/posts/", import.meta.url));

function fail(message) {
  console.error(`Erro: ${message}`);
  process.exit(1);
}

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: { titulo: { type: "string" }, tags: { type: "string" } },
  });
} catch (error) {
  fail(error.message);
}

const [input, ...rest] = args.positionals;
if (!input || rest.length) {
  fail('informe um arquivo só. Exemplo: npm run importar -- "meu texto.odt"');
}
const file = resolve(input);
if (!existsSync(file)) fail(`não encontrei ${file}`);
const ext = extname(file).toLowerCase();

/** O LibreOffice só entra para ODT, que vira DOCX antes da conversão. */
function odtToDocx(source, dir) {
  const run = (bin) =>
    execFileSync(
      bin,
      [
        // Perfil próprio: funciona mesmo com o LibreOffice aberto.
        `-env:UserInstallation=${pathToFileURL(join(dir, "perfil"))}`,
        "--headless",
        "--convert-to",
        "docx",
        "--outdir",
        dir,
        source,
      ],
      { stdio: "ignore", timeout: 120_000 },
    );
  try {
    run("soffice");
  } catch (error) {
    if (error.code === "ENOENT") fail("para ODT é preciso ter o LibreOffice instalado.");
    throw error;
  }
  const out = join(dir, `${basename(source, extname(source))}.docx`);
  if (!existsSync(out)) fail("o LibreOffice não conseguiu converter o arquivo.");
  return out;
}

async function docxToMarkdown(path, images) {
  const { value } = await mammoth.convertToHtml(
    { path },
    {
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Quote'] => blockquote > p:fresh",
        "p[style-name='Intense Quote'] => blockquote > p:fresh",
        "p[style-name='Block Quotation'] => blockquote > p:fresh",
        "p[style-name='Quotations'] => blockquote > p:fresh",
      ],
      convertImage: mammoth.images.imgElement(async (image) => {
        const type = image.contentType.split("/")[1].replace("jpeg", "jpg").replace(/\+.*/, "");
        images.push({ data: await image.readAsBuffer(), type });
        return { src: `imagem-${images.length}` };
      }),
    },
  );
  const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });
  return turndown.turndown(value);
}

/** PDF não guarda parágrafos: eles são deduzidos pelo tamanho das linhas. */
async function pdfToMarkdown(path) {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(readFileSync(path)));
  const { text } = await extractText(pdf, { mergePages: false });
  const lines = text.join("\n").split("\n").map((line) => line.trim());
  const longest = Math.max(0, ...lines.map((line) => line.length));
  const blocks = [""];
  for (const line of lines) {
    if (!line) {
      blocks.push("");
      continue;
    }
    blocks[blocks.length - 1] += `${blocks.at(-1) ? " " : ""}${line}`;
    if (line.length < longest * 0.8) blocks.push("");
  }
  return blocks.filter(Boolean).join("\n\n");
}

const images = [];
let markdown;
const temp = mkdtempSync(join(tmpdir(), "importar-"));
try {
  if (ext === ".docx") markdown = await docxToMarkdown(file, images);
  else if (ext === ".odt") markdown = await docxToMarkdown(odtToDocx(file, temp), images);
  else if (ext === ".pdf") markdown = await pdfToMarkdown(file);
  else fail(`formato ${ext || "desconhecido"} não aceito. Use DOCX, ODT ou PDF.`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

markdown = markdown.replace(/\u00a0/g, " ").trim();
if (!markdown) fail("não achei texto no arquivo (se for um PDF escaneado, ele só tem imagens).");

// Textos colados de um PDF chegam com um "parágrafo" por linha. Quando um não
// termina a frase e o seguinte começa em minúscula, os dois são um só.
markdown = markdown.replace(/([\p{L}\p{N},])\n\n(?=\p{Ll})/gu, "$1 ");

// Um título no começo do documento vira o título do post.
const heading = markdown.match(/^# (.+)\n*/);
if (heading) markdown = markdown.slice(heading[0].length);
const title =
  args.values.titulo ??
  heading?.[1].replace(/[*_\\]/g, "").trim() ??
  basename(file, extname(file)).replace(/[-_]+/g, " ").trim();

const slug = title
  .normalize("NFD")
  .replace(/\p{Diacritic}/gu, "")
  .replace(/[^A-Za-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!slug) fail('não consegui montar o nome do arquivo. Use --titulo "Meu título".');

// "2026-12-16 20:45:00" no horário de São Paulo.
const now = new Date().toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" });
const name = `${now.slice(0, 10)}-${slug}`;
const target = join(POSTS, `${name}.md`);
if (existsSync(target)) fail(`já existe ${target}`);

if (images.length) {
  mkdirSync(join(POSTS, "imagens"), { recursive: true });
  images.forEach(({ data, type }, index) => {
    const image = `${name}-${index + 1}.${type}`;
    writeFileSync(join(POSTS, "imagens", image), data);
    markdown = markdown.replace(`(imagem-${index + 1})`, `(./imagens/${image})`);
  });
}

const tags = (args.values.tags ?? "")
  .split(",")
  .map((tag) => tag.trim())
  .filter(Boolean);

writeFileSync(
  target,
  `---
title: ${JSON.stringify(title)}
date: ${now} -0300
tags: ${JSON.stringify(tags)}
draft: true
---

${markdown}
`,
);

console.log(`Rascunho criado: ${target}`);
if (ext === ".pdf") {
  console.log("PDF perde negrito, links e alguns parágrafos: confira com atenção.");
}
console.log('Veja com "npm run dev". Para publicar, apague a linha "draft: true".');
