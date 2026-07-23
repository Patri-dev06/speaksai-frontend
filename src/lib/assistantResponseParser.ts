import { createElement, type ReactNode } from "react";

export type FormattedBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[]; start?: number }
  | { type: "table"; headers: string[]; rows: string[][] };

function stripMarkdownEmphasis(text: string): string {
  return text.replace(/^\*\*(.+)\*\*$/, "$1").trim();
}

export function renderInlineText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return createElement(
        "strong",
        { key: `${part}-${index}`, className: "font-semibold text-white" },
        part.slice(2, -2),
      );
    }

    return part;
  });
}

function isMarkdownTableLine(line: string): boolean {
  return line.startsWith("|") && line.endsWith("|") && line.slice(1, -1).includes("|");
}

function isMarkdownTableSeparator(line: string): boolean {
  if (!isMarkdownTableLine(line)) return false;

  return splitMarkdownTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function splitMarkdownTableRow(line: string): string[] {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function parseAssistantResponse(content: string): FormattedBlock[] {
  const blocks: FormattedBlock[] = [];
  const lines = content.split(/\r?\n/);
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let table: { headers: string[]; rows: string[][] } | null = null;
  let orderedListStart = 1;
  let nextOrderedListNumber = 1;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    blocks.push({
      type: "list",
      ordered: list.ordered,
      items: list.items,
      start: list.ordered ? orderedListStart : undefined,
    });
    list = null;
  };

  const flushTable = () => {
    if (!table) return;
    if (table.headers.length > 0 && table.rows.length > 0) {
      blocks.push({ type: "table", ...table });
    }
    table = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    const numberedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    const headingMatch = line.match(/^#{1,6}\s+(.+)$/);

    if (/^\*\*[^*]+\*\*$/.test(line) || headingMatch) {
      flushParagraph();
      flushList();
      flushTable();
      blocks.push({ type: "heading", text: stripMarkdownEmphasis(headingMatch?.[1] ?? line) });
      nextOrderedListNumber = 1;
      continue;
    }

    if (isMarkdownTableLine(line)) {
      flushParagraph();
      flushList();

      if (isMarkdownTableSeparator(line)) {
        continue;
      }

      const cells = splitMarkdownTableRow(line);

      if (!table) {
        table = { headers: cells, rows: [] };
      } else {
        table.rows.push(cells);
      }
      continue;
    }

    if (numberedMatch || bulletMatch) {
      flushParagraph();
      flushTable();
      const ordered = Boolean(numberedMatch);
      const item = numberedMatch?.[2] ?? bulletMatch?.[1] ?? "";

      if (!list || list.ordered !== ordered) {
        flushList();
        if (ordered) {
          const sourceNumber = Number(numberedMatch?.[1]);
          orderedListStart = nextOrderedListNumber === 1 && Number.isFinite(sourceNumber)
            ? sourceNumber
            : nextOrderedListNumber;
        }
        list = { ordered, items: [] };
      }

      list.items.push(item);
      if (ordered) {
        nextOrderedListNumber += 1;
      }
      continue;
    }

    flushList();
    flushTable();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  flushTable();

  return blocks;
}
