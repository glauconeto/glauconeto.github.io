import type { Post } from "./posts";

const MAX = 180;

/** A descrição do texto ou, na falta dela, o começo do primeiro parágrafo. */
export function excerpt(post: Post): string {
  if (post.data.description) return post.data.description;

  const first =
    (post.body ?? "")
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find((block) => block && !/^([#>!]|[-*] |\d+\. |```)/.test(block)) ?? "";

  const text = first
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= MAX) return text;
  const cut = text.slice(0, MAX);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s.,;:…(–—-]+$/, "")}…`;
}
