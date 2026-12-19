import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MarkdownBlock } from "@/lib/blog";

function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `inline-${keyCounter++}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-bold text-navy-950">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-navy-950 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = linkMatch[1];
        const href = linkMatch[2];
        const isInternal = href.startsWith("/");

        if (isInternal) {
          parts.push(
            <Link
              key={key}
              href={href}
              className="text-orange-600 font-semibold underline decoration-orange-500/40 underline-offset-4 hover:text-orange-700 transition-colors"
            >
              {label}
            </Link>
          );
        } else {
          parts.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 font-semibold underline decoration-orange-500/40 underline-offset-4 hover:text-orange-700 transition-colors"
            >
              {label}
            </a>
          );
        }
      } else {
        parts.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function BlogBlocks({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={idx}
                id={block.id}
                className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-navy-950 tracking-tight mt-10 mb-4 leading-snug"
              >
                {renderInline(block.text)}
              </h2>
            );

          case "h3":
            return (
              <h3
                key={idx}
                id={block.id}
                className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight mt-7 mb-3 leading-snug"
              >
                {renderInline(block.text)}
              </h3>
            );

          case "paragraph":
            return (
              <p
                key={idx}
                className="text-[15px] sm:text-base text-navy-900/80 leading-relaxed my-4"
              >
                {renderInline(block.text)}
              </p>
            );

          case "ul":
            return (
              <ul
                key={idx}
                className="list-disc pl-5 sm:pl-6 space-y-2.5 text-[15px] sm:text-base text-navy-900/80 leading-relaxed my-4 marker:text-orange-500"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInline(item)}</li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol
                key={idx}
                className="list-decimal pl-5 sm:pl-6 space-y-2.5 text-[15px] sm:text-base text-navy-900/80 leading-relaxed my-4 marker:font-bold marker:text-orange-600"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInline(item)}</li>
                ))}
              </ol>
            );

          case "image":
            return (
              <figure key={idx} className="my-7">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    width={block.width}
                    height={block.height}
                    className="w-full h-auto object-cover"
                  />
                </div>
                {block.alt && (
                  <figcaption className="mt-2 text-xs text-navy-900/55 text-center">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );

          case "table":
            return (
              <div
                key={idx}
                className="my-6 w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs"
              >
                <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                  <thead className="bg-navy-950 text-white">
                    <tr>
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="px-4 py-3 font-bold tracking-wide whitespace-nowrap"
                        >
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={rIdx % 2 === 0 ? "bg-white" : "bg-slate-50/70"}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 text-navy-900/80 ${
                              cIdx === 0 ? "font-bold text-navy-950 whitespace-nowrap" : ""
                            }`}
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return null;
        }
      })}
    </>
  );
}
