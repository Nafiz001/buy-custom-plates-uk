import type { ReactNode } from "react";
import Link from "next/link";

/* Renders the small markdown set the page copy uses: headings, paragraphs, tables, lists, bold and links. */

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, href] = link;
    if (href === "#plate-builder") return <a key={i} href={href} className="sec-cta">{label}</a>;
    if (href.startsWith("/")) return <Link key={i} href={href}>{label}</Link>;
    return <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
  });
}

const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  const isBlock = (l: string) => /^(#{2,4} |\||- |\d+\. )/.test(l);

  while (i < lines.length) {
    const line = lines[i].trim();
    const key = i;
    if (!line) { i++; continue; }

    const heading = line.match(/^(#{2,4}) (.+)$/);
    if (heading) {
      const Tag = `h${heading[1].length}` as "h2" | "h3" | "h4";
      out.push(<Tag key={key}>{inline(heading[2])}</Tag>);
      i++;
    } else if (line.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim());
      const [head, , ...body] = rows;
      out.push(
        <div key={key} className="pg-table">
          <table>
            <thead><tr>{cells(head).map((c, n) => <th key={n} scope="col">{inline(c)}</th>)}</tr></thead>
            <tbody>
              {body.map((r, y) => <tr key={y}>{cells(r).map((c, n) => <td key={n}>{inline(c)}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      );
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const marker = ordered ? /^\d+\. / : /^- /;
      const items: string[] = [];
      while (i < lines.length && marker.test(lines[i].trim())) items.push(lines[i++].trim().replace(marker, ""));
      const List = ordered ? "ol" : "ul";
      out.push(<List key={key}>{items.map((t, n) => <li key={n}>{inline(t)}</li>)}</List>);
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !(para.length && isBlock(lines[i].trim()))) para.push(lines[i++].trim());
      const text = para.join(" ");
      const onlyLinks = /^(\[[^\]]+\]\([^)]+\)( · )?)+$/.test(text);
      out.push(
        onlyLinks && !text.includes("#plate-builder") ? (
          <p key={key} className="pg-chips">{inline(text.replace(/ · /g, ""))}</p>
        ) : (
          <p key={key}>{inline(text)}</p>
        )
      );
    }
  }
  return <>{out}</>;
}
