import fs from "fs";
import path from "path";
import { BlogFAQItem, BlogPost } from "@/types";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const PUBLIC_DIR = path.join(process.cwd(), "public");

export type MarkdownBlock =
  | { type: "h2"; text: string; id: string }
  | { type: "h3"; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "image"; alt: string; src: string; width: number; height: number }
  | { type: "table"; headers: string[]; rows: string[][] };

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'");
  }
  return trimmed;
}

/** Reads pixel dimensions from local PNG or JPEG headers under public/ for zero-CLS rendering. */
export function getImageDimensions(publicPath: string): { width: number; height: number } {
  const fallback = { width: 1200, height: 675 };
  if (!publicPath.startsWith("/")) return fallback;

  try {
    const filePath = path.join(PUBLIC_DIR, publicPath.replace(/^\//, ""));
    if (!fs.existsSync(filePath)) return fallback;
    const buf = fs.readFileSync(filePath);

    // PNG signature check
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }

    // JPEG SOF0/SOF2 marker scan
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const segLen = buf.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; content: string } {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Blog markdown file is missing a valid YAML frontmatter block.");
  }

  const yamlBlock = match[1];
  const content = match[2].trim();
  const data: Record<string, unknown> = {};
  const lines = yamlBlock.split("\n");

  let currentArrayKey: "faq" | "related" | null = null;
  let currentFaqItem: Partial<BlogFAQItem> | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    // Nested object properties inside faq list
    if (currentArrayKey === "faq" && /^\s{2,}(q|a):\s*/.test(line)) {
      const propMatch = line.match(/^\s+(q|a):\s*(.*)$/);
      if (propMatch) {
        if (!currentFaqItem) currentFaqItem = {};
        currentFaqItem[propMatch[1] as "q" | "a"] = unquote(propMatch[2]);
      }
      continue;
    }

    // List item under faq or related
    if (currentArrayKey && /^\s*-\s*/.test(line)) {
      const listMatch = line.match(/^\s*-\s*(.*)$/);
      if (listMatch) {
        if (currentArrayKey === "faq") {
          const itemBody = listMatch[1];
          const faqArr = (data.faq as BlogFAQItem[]) || [];
          if (currentFaqItem && currentFaqItem.q && currentFaqItem.a) {
            faqArr.push({ q: currentFaqItem.q, a: currentFaqItem.a });
          }
          currentFaqItem = {};
          const inlineProp = itemBody.match(/^(q|a):\s*(.*)$/);
          if (inlineProp) {
            currentFaqItem[inlineProp[1] as "q" | "a"] = unquote(inlineProp[2]);
          }
          data.faq = faqArr;
        } else if (currentArrayKey === "related") {
          const relArr = (data.related as string[]) || [];
          const val = unquote(listMatch[1]);
          if (val) relArr.push(val);
          data.related = relArr;
        }
      }
      continue;
    }

    // Flush open faq item before moving to a top-level key
    if (currentArrayKey === "faq" && currentFaqItem && currentFaqItem.q && currentFaqItem.a) {
      const faqArr = (data.faq as BlogFAQItem[]) || [];
      faqArr.push({ q: currentFaqItem.q, a: currentFaqItem.a });
      data.faq = faqArr;
      currentFaqItem = null;
    }
    currentArrayKey = null;

    const topMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!topMatch) continue;

    const key = topMatch[1];
    const rawVal = topMatch[2].trim();

    if (key === "faq" && rawVal === "") {
      data.faq = [];
      currentArrayKey = "faq";
    } else if (key === "related") {
      if (rawVal === "[]") {
        data.related = [];
      } else if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
        const inner = rawVal.slice(1, -1).trim();
        data.related = inner
          ? inner.split(",").map((part) => unquote(part)).filter(Boolean)
          : [];
      } else if (rawVal === "") {
        data.related = [];
        currentArrayKey = "related";
      } else {
        data.related = [unquote(rawVal)];
      }
    } else {
      data[key] = unquote(rawVal);
    }
  }

  if (currentArrayKey === "faq" && currentFaqItem && currentFaqItem.q && currentFaqItem.a) {
    const faqArr = (data.faq as BlogFAQItem[]) || [];
    faqArr.push({ q: currentFaqItem.q, a: currentFaqItem.a });
    data.faq = faqArr;
  }

  return { data, content };
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** Parses Markdown body into structured blocks for consistent, safe React rendering. */
export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // H2 heading
    if (line.startsWith("## ")) {
      const text = line.slice(3).trim();
      blocks.push({ type: "h2", text, id: slugifyHeading(text) });
      i++;
      continue;
    }

    // H3 heading
    if (line.startsWith("### ")) {
      const text = line.slice(4).trim();
      blocks.push({ type: "h3", text, id: slugifyHeading(text) });
      i++;
      continue;
    }

    // Standalone image line
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1].trim();
      const src = imgMatch[2].trim();
      const dims = getImageDimensions(src);
      blocks.push({ type: "image", alt, src, width: dims.width, height: dims.height });
      i++;
      continue;
    }

    // Pipe table (header + separator + body rows)
    if (
      line.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (join wrapped lines until blank line or block starter)
    const paraLines: string[] = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith("## ") ||
        next.startsWith("### ") ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        next.startsWith("|") ||
        /^!\[([^\]]*)\]\(([^)]+)\)$/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

/**
 * Splits parsed blocks around the first H2 section and after the 3rd H2 section
 * so inline CTA boxes appear right after the first section and in the middle of the post.
 */
export function splitBlocksForCtas(blocks: MarkdownBlock[]): {
  beforeFirstCta: MarkdownBlock[];
  betweenCtas: MarkdownBlock[];
  afterSecondCta: MarkdownBlock[];
} {
  const h2Indices: number[] = [];
  blocks.forEach((b, idx) => {
    if (b.type === "h2") h2Indices.push(idx);
  });

  if (h2Indices.length >= 4) {
    const firstSplit = h2Indices[1];
    const secondSplit = h2Indices[3];
    return {
      beforeFirstCta: blocks.slice(0, firstSplit),
      betweenCtas: blocks.slice(firstSplit, secondSplit),
      afterSecondCta: blocks.slice(secondSplit),
    };
  }

  if (h2Indices.length >= 2) {
    const firstSplit = h2Indices[1];
    return {
      beforeFirstCta: blocks.slice(0, firstSplit),
      betweenCtas: blocks.slice(firstSplit),
      afterSecondCta: [],
    };
  }

  return {
    beforeFirstCta: blocks,
    betweenCtas: [],
    afterSecondCta: [],
  };
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"));

  const posts: BlogPost[] = files.map((fileName) => {
    const fullPath = path.join(BLOG_DIR, fileName);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = parseFrontmatter(raw);
    const fileSlug = fileName.replace(/\.md$/, "");
    const heroImage = String(data.heroImage || "/images/catenary-car-parking-front.jpg");
    const heroDims = getImageDimensions(heroImage);

    return {
      title: String(data.title || ""),
      seoTitle: String(data.seoTitle || data.title || ""),
      description: String(data.description || ""),
      slug: String(data.slug || fileSlug),
      date: String(data.date || ""),
      updated: String(data.updated || data.date || ""),
      category: String(data.category || "Structural Engineering"),
      keyword: String(data.keyword || ""),
      heroImage,
      heroAlt: String(data.heroAlt || data.title || ""),
      readTime: String(data.readTime || "5 min read"),
      whatsappText: String(
        data.whatsappText ||
          "Hi CINORS, I would like to get a free consultation and quote for my roofing / steel structure project."
      ),
      faq: Array.isArray(data.faq) ? (data.faq as BlogFAQItem[]) : [],
      related: Array.isArray(data.related) ? (data.related as string[]) : [],
      content,
      heroWidth: heroDims.width,
      heroHeight: heroDims.height,
    };
  });

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getRelatedPosts(slugs: string[]): BlogPost[] {
  if (!slugs || slugs.length === 0) return [];
  const all = getAllPosts();
  return slugs
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is BlogPost => Boolean(p));
}

export function formatBlogDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
