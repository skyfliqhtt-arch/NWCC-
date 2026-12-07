import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { isExternal, safeHref } from "@/lib/utils";

/*
 * Tiny, safe Markdown renderer for admin-edited text. It builds React elements (never raw HTML), so content can't
 * inject markup, and links are limited to http(s), mailto, tel and site-relative URLs.
 * Supported: ## / ### headings, paragraphs, - lists, 1. lists, > quotes, **bold**, *italic*, [text](url), bare URLs.
 */

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s<)]+)/g;

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const parts = text.split(INLINE);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={key}>{renderInline(part.slice(1, -1), key)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) return <SafeLink key={key} href={link[2]}>{link[1]}</SafeLink>;
    if (/^https?:\/\//.test(part)) {
      const trimmed = part.replace(/[.,;:!?]+$/, "");
      const rest = part.slice(trimmed.length);
      return (
        <Fragment key={key}>
          <SafeLink href={trimmed}>{trimmed.replace(/^https?:\/\/(www\.)?/, "")}</SafeLink>
          {rest}
        </Fragment>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

function SafeLink({ href, children }: { href: string; children: ReactNode }) {
  const safe = safeHref(href);
  if (!safe) return <>{children}</>;
  if (isExternal(safe)) {
    return (
      <a href={safe} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (safe.startsWith("mailto:") || safe.startsWith("tel:") || safe.startsWith("#")) return <a href={safe}>{children}</a>;
  return <Link href={safe}>{children}</Link>;
}

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] };

function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  let quote: string[] = [];

  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", text: para.join("\n") });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  const flushQuote = () => {
    if (quote.length) blocks.push({ type: "quote", text: quote.join("\n") });
    quote = [];
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushAll();
      continue;
    }
    const h = line.match(/^(#{2,3})\s+(.*)$/);
    if (h) {
      flushAll();
      blocks.push({ type: h[1].length === 2 ? "h2" : "h3", text: h[2] });
      continue;
    }
    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      flushQuote();
      const type = ul ? "ul" : "ol";
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((ul ?? ol)![1]);
      continue;
    }
    if (line.startsWith(">")) {
      flushPara();
      flushList();
      quote.push(line.replace(/^>\s?/, ""));
      continue;
    }
    flushList();
    flushQuote();
    para.push(line);
  }
  flushAll();
  return blocks;
}

function Lines({ text, k }: { text: string; k: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {renderInline(l, `${k}-${i}`)}
        </Fragment>
      ))}
    </>
  );
}

export function Prose({ children, className = "" }: { children: string; className?: string }) {
  const blocks = parseBlocks(children);
  return (
    <div className={`prose-nwcc ${className}`}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        switch (b.type) {
          case "h2":
            return <h2 key={k}>{renderInline(b.text, k)}</h2>;
          case "h3":
            return <h3 key={k}>{renderInline(b.text, k)}</h3>;
          case "quote":
            return (
              <blockquote key={k}>
                <Lines text={b.text} k={k} />
              </blockquote>
            );
          case "ul":
            return (
              <ul key={k}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it, `${k}-${j}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={k}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it, `${k}-${j}`)}</li>
                ))}
              </ol>
            );
          default:
            return (
              <p key={k}>
                <Lines text={b.text} k={k} />
              </p>
            );
        }
      })}
    </div>
  );
}
