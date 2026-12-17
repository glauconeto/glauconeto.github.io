import { SITE } from "../config";

/** "5 de agosto de 2026" — used in prose contexts. */
export function formatDate(date: Date, lang: string = SITE.lang): string {
  return new Intl.DateTimeFormat(lang, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: SITE.timeZone,
  }).format(date);
}

/** "05.08.2026" — used in the monospace metadata rows. */
export function formatDateStamp(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: SITE.timeZone,
  })
    .format(date)
    .replaceAll("/", ".");
}

/** Value for <time datetime>. */
export function isoDate(date: Date): string {
  return date.toISOString();
}
