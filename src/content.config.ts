import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  // Arquivos que começam com _ são ignorados.
  loader: glob({
    base: "./src/content/posts",
    pattern: "**/[^_]*.md",
    // 2025-03-08-Singular.md vira /posts/Singular/, com maiúsculas e tudo,
    // para os links do blog antigo continuarem valendo.
    generateId: ({ entry }) =>
      entry.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      /** Opcional. Sem ela, as listas usam o começo do texto. */
      description: z.string().optional(),
      tags: z.array(z.string()).default([]),
      /** Rascunho: aparece no `npm run dev`, mas não é publicado. */
      draft: z.boolean().default(false),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
    }),
});

export const collections = { posts };
