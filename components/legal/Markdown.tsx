import Link from "next/link";
import { ReactNode } from "react";

// Shows policy text written in simple Markdown (edited in the admin):
//   ## Heading   ### Sub-heading   - bullet   1. numbered   > note
//   **bold**   [link text](/policies/refund)   | table | rows |
// Builds React elements (no raw HTML), so the text cannot inject scripts.

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\*\*/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// headings for the "On this page" list
export function headingsOf(markdown: string) {
  return markdown
    .split(/\r?\n/)
    .filter((line) => /^## /.test(line))
    .map((line) => {
      const text = line.replace(/^## /, "").trim();
      return { id: slugify(text), text: text.replace(/\*\*/g, "") };
    });
}

function inline(text: string, key: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*(.+?)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const id = `${key}-${index++}`;
    if (match[1] != undefined) {
      parts.push(<strong key={id} className="font-semibold text-navy-950">{inline(match[1], id)}</strong>);
    } else if (match[2] != undefined) {
      const href = match[3];
      const safe = /^(\/|https?:\/\/|mailto:|tel:|#)/.test(href) ? href : "#";
      parts.push(
        safe.startsWith("/") || safe.startsWith("#") ? (
          <Link key={id} href={safe} className="font-medium text-gold-600 underline decoration-gold-400/60 underline-offset-2 hover:text-navy-900">
            {match[2]}
          </Link>
        ) : (
          <a key={id} href={safe} target="_blank" rel="noopener noreferrer" className="font-medium text-gold-600 underline underline-offset-2">
            {match[2]}
          </a>
        ),
      );
    } else if (match[4] != undefined) {
      parts.push(<em key={id}>{match[4]}</em>);
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

type Block =
  | { kind: "h2" | "h3" | "p" | "quote"; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "table"; header: string[]; rows: string[][] };

function blocksOf(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed == "") {
      flush();
    } else if (trimmed.startsWith("### ")) {
      flush();
      blocks.push({ kind: "h3", text: trimmed.slice(4) });
    } else if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      flush();
      blocks.push({ kind: "h2", text: trimmed.replace(/^#+ /, "") });
    } else if (trimmed.startsWith("> ")) {
      flush();
      blocks.push({ kind: "quote", text: trimmed.slice(2) });
    } else if (/^[-*] /.test(trimmed) || /^\d+\. /.test(trimmed)) {
      flush();
      const ordered = /^\d+\. /.test(trimmed);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\s*\d+\. /.test(lines[i]) : /^\s*[-*] /.test(lines[i]))) {
        items.push(lines[i].trim().replace(/^([-*]|\d+\.) /, ""));
        i++;
      }
      i--;
      blocks.push({ kind: ordered ? "ol" : "ul", items });
    } else if (trimmed.startsWith("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      flush();
      const header = cells(trimmed);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(cells(lines[i]));
        i++;
      }
      i--;
      blocks.push({ kind: "table", header, rows });
    } else {
      paragraph.push(trimmed);
    }
  }
  flush();
  return blocks;
}

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[0.95rem] leading-relaxed text-slate-700">
      {blocksOf(text).map((block, index) => {
        const key = `b${index}`;
        switch (block.kind) {
          case "h2":
            return (
              <h2 key={key} id={slugify(block.text)} className="heading-display scroll-mt-32 pt-4 text-xl text-navy-950 sm:text-2xl">
                {inline(block.text, key)}
              </h2>
            );
          case "h3":
            return <h3 key={key} className="pt-2 font-semibold text-navy-950">{inline(block.text, key)}</h3>;
          case "quote":
            return (
              <p key={key} className="rounded-xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200">
                {inline(block.text, key)}
              </p>
            );
          case "ul":
          case "ol": {
            const List = block.kind == "ul" ? "ul" : "ol";
            return (
              <List key={key} className={`space-y-1.5 pl-6 ${block.kind == "ul" ? "list-disc" : "list-decimal"} marker:text-gold-600`}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="pl-1">{inline(item, `${key}-${itemIndex}`)}</li>
                ))}
              </List>
            );
          }
          case "table":
            return (
              <div key={key} className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
                <table className="w-full min-w-[28rem] text-left text-sm">
                  <thead className="bg-navy-50 text-navy-900">
                    <tr>
                      {block.header.map((cell, cellIndex) => (
                        <th key={cellIndex} className="px-4 py-2.5 font-semibold">{inline(cell, `${key}-h${cellIndex}`)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="align-top">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-4 py-2.5">{inline(cell, `${key}-${rowIndex}-${cellIndex}`)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return <p key={key}>{inline(block.text, key)}</p>;
        }
      })}
    </div>
  );
}
