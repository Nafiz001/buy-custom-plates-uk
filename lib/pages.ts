import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Page copy lives in content/pages (client handover, 27 Nov 2026). Edit the .md file to change a page. */
export type PageData = {
  path: string;
  file: string;
  meta: Record<string, string>;
  title: string; /* H1 */
  body: string; /* markdown after the H1 */
};

const DIR = path.join(process.cwd(), "content", "pages");

function load(file: string): PageData {
  const raw = readFileSync(path.join(DIR, file), "utf8").replace(/\r\n/g, "\n");
  const [, front, rest] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  const meta: Record<string, string> = {};
  for (const line of front.split("\n")) {
    const m = line.match(/^(\w+):\s*"?(.*?)"?\s*$/);
    if (m) meta[m[1]] = m[2];
  }
  const h1 = rest.match(/^# (.+)$/m);
  return { path: meta.path, file: file.replace(/\.md$/, ""), meta, title: h1?.[1] ?? meta.meta_title, body: rest.replace(/^# .+$/m, "").trim() };
}

let cache: Map<string, PageData> | null = null;

export function allPages(): Map<string, PageData> {
  if (!cache || process.env.NODE_ENV !== "production") {
    cache = new Map(readdirSync(DIR).filter((f) => f.endsWith(".md")).map(load).map((p) => [p.path, p]));
  }
  return cache;
}

export function pageSchema(file: string): { "@graph": { "@type": string; itemListElement?: { name: string; item: string }[] }[] } {
  return JSON.parse(readFileSync(path.join(process.cwd(), "content", "schema", `${file}.json`), "utf8"));
}
