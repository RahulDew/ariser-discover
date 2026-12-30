import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FaCheck, FaChevronDown, FaChevronUp, FaCode, FaCopy, FaFileAlt } from "react-icons/fa";
import { assignHeadingId, OutlineHeading, ReaderStats } from "../../lib/scraperMarkdown";
import { normalizeScrapeUrl } from "../../lib/scraperHero";

interface ScraperReaderBodyProps {
  markdown?: string;
  plainText?: string;
  baseUrl: string;
  stats: ReaderStats;
  outline: OutlineHeading[];
  expanded: boolean;
  onToggleExpanded: () => void;
}

const PREVIEW_CHAR_LIMIT = 6500;

function extractNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join("");
  if (React.isValidElement(node) && node.props) {
    return extractNodeText((node.props as { children?: React.ReactNode }).children);
  }
  return "";
}

function resolveSafeHref(href: string | undefined, baseUrl: string): string | null {
  if (!href) return null;
  if (href.startsWith("#")) return href;
  try {
    const resolved = new URL(href, normalizeScrapeUrl(baseUrl));
    if (resolved.protocol === "http:" || resolved.protocol === "https:") {
      return resolved.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const ScraperReaderBody: React.FC<ScraperReaderBodyProps> = ({
  markdown,
  plainText,
  baseUrl,
  stats,
  expanded,
  onToggleExpanded,
}) => {
  const [viewMode, setViewMode] = useState<"reader" | "source">("reader");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const rawContent = useMemo(() => {
    if (markdown && markdown.trim()) return markdown;
    return plainText || "";
  }, [markdown, plainText]);

  const isTruncated = rawContent.length > PREVIEW_CHAR_LIMIT;
  const visibleContent = useMemo(() => {
    if (!isTruncated || expanded) return rawContent;
    const slice = rawContent.slice(0, PREVIEW_CHAR_LIMIT);
    const lastBreak = slice.lastIndexOf("\n\n");
    return lastBreak > PREVIEW_CHAR_LIMIT * 0.55 ? slice.slice(0, lastBreak) : slice;
  }, [rawContent, isTruncated, expanded]);

  const handleCopyContent = async () => {
    if (!rawContent) return;
    try {
      await navigator.clipboard.writeText(rawContent);
      setCopied(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked in non-HTTPS test contexts */
    }
  };

  // Create a fresh Map on every render so heading IDs match parseMarkdownOutline() deterministically
  const seenHeadingIds = new Map<string, number>();

  return (
    <div className="border border-theme-border/35 bg-theme-card/35 rounded-3xl overflow-hidden shadow-xs min-w-0">
      <div className="px-5 sm:px-6 py-3.5 border-b border-theme-border/35 bg-theme-card/55 flex flex-wrap items-center justify-between gap-3 select-none">
        <div>
          <h3 className="text-sm font-bold text-theme-text">Extracted Article Reader</h3>
          <p className="text-[11px] text-theme-muted mt-0.5 font-medium">
            {stats.wordCount.toLocaleString()} words · ~{stats.readTimeMins} min read
            {stats.tableCount > 0 ? ` · ${stats.tableCount} ${stats.tableCount === 1 ? "table" : "tables"}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex p-0.5 bg-theme-bg/65 border border-theme-border/35 rounded-full">
            <button
              type="button"
              onClick={() => setViewMode("reader")}
              aria-pressed={viewMode === "reader"}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition ${
                viewMode === "reader"
                  ? "bg-theme-accent text-white shadow-xs"
                  : "text-theme-muted hover:text-theme-text"
              }`}
            >
              <FaFileAlt className="text-[10px]" />
              <span>Reader</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("source")}
              aria-pressed={viewMode === "source"}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition ${
                viewMode === "source"
                  ? "bg-theme-accent text-white shadow-xs"
                  : "text-theme-muted hover:text-theme-text"
              }`}
            >
              <FaCode className="text-[10px]" />
              <span>Markdown</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyContent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-theme-border/40 bg-theme-card/75 hover:border-theme-accent/60 text-xs font-bold text-theme-text hover:text-theme-accent transition"
          >
            {copied ? <FaCheck className="text-[10px] text-emerald-500" /> : <FaCopy className="text-[10px]" />}
            <span>{copied ? "Copied" : markdown ? "Copy MD" : "Copy Text"}</span>
          </button>
        </div>
      </div>

      <div className="relative px-5 py-6 sm:px-8 sm:py-8">
        {viewMode === "source" ? (
          <pre className="p-4 sm:p-5 rounded-2xl bg-theme-bg/75 border border-theme-border/35 text-xs font-mono text-theme-text/85 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed max-h-[680px] overflow-y-auto">
            {visibleContent}
          </pre>
        ) : (
          <div className="space-y-4 min-w-0">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => {
                  const id = assignHeadingId(extractNodeText(children), seenHeadingIds);
                  return (
                    <h1 id={id} className="scroll-mt-8 text-2xl sm:text-3xl font-bold font-serif-lumen text-theme-text pt-2 pb-1 leading-tight">
                      {children}
                    </h1>
                  );
                },
                h2: ({ children }) => {
                  const id = assignHeadingId(extractNodeText(children), seenHeadingIds);
                  return (
                    <h2 id={id} className="scroll-mt-8 text-xl sm:text-2xl font-bold font-serif-lumen text-theme-accent pt-5 pb-1 border-b border-theme-border/25 leading-snug">
                      {children}
                    </h2>
                  );
                },
                h3: ({ children }) => {
                  const id = assignHeadingId(extractNodeText(children), seenHeadingIds);
                  return (
                    <h3 id={id} className="scroll-mt-8 text-base sm:text-lg font-bold font-serif-lumen text-theme-text pt-3 leading-snug">
                      {children}
                    </h3>
                  );
                },
                p: ({ children }) => (
                  <p className="text-sm sm:text-[15.5px] text-theme-text/85 leading-[1.82] font-serif-lumen">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-theme-text/85 leading-relaxed font-serif-lumen">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-5 space-y-1.5 text-sm sm:text-[15px] text-theme-text/85 leading-relaxed font-serif-lumen">
                    {children}
                  </ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 border-theme-accent pl-4 py-2 pr-3 bg-theme-accent/5 rounded-r-xl italic text-theme-text/80 text-sm sm:text-[15px]">
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => {
                  const safe = resolveSafeHref(href, baseUrl);
                  if (!safe) return <span>{children}</span>;
                  return (
                    <a
                      href={safe}
                      rel="noopener noreferrer"
                      className="text-theme-accent font-medium underline decoration-theme-accent/35 underline-offset-2 hover:decoration-theme-accent transition-colors break-words"
                    >
                      {children}
                    </a>
                  );
                },
                img: ({ src, alt }) => {
                  const safe = resolveSafeHref(src, baseUrl);
                  if (!safe) return null;
                  return (
                    <img
                      src={safe}
                      alt={alt || ""}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                      className="my-3 max-h-[340px] w-auto max-w-full rounded-2xl border border-theme-border/30 bg-theme-card/45 object-contain shadow-xs"
                    />
                  );
                },
                table: ({ children }) => (
                  <div className="my-5 overflow-x-auto rounded-2xl border border-theme-border/35 bg-theme-card/30">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">{children}</table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="px-3.5 py-2.5 bg-theme-card/65 font-bold text-theme-accent border-b border-theme-border/35">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="px-3.5 py-2 text-theme-text/85 border-b border-theme-border/20 align-top">
                    {children}
                  </td>
                ),
                pre: ({ children }) => (
                  <pre className="my-4 p-4 rounded-2xl bg-theme-bg/80 border border-theme-border/35 text-xs font-mono text-theme-text overflow-x-auto leading-relaxed">
                    {children}
                  </pre>
                ),
                code: ({ children, className }) => {
                  const isBlock = Boolean(className?.includes("language-"));
                  if (isBlock) return <code className={className}>{children}</code>;
                  return (
                    <code className="px-1.5 py-0.5 rounded bg-theme-card/80 border border-theme-border/30 font-mono text-[12px] text-theme-accent">
                      {children}
                    </code>
                  );
                },
              }}
            >
              {visibleContent}
            </ReactMarkdown>
          </div>
        )}

        {isTruncated && !expanded && (
          <div
            className="h-20 -mt-16 relative pointer-events-none"
            style={{ background: "linear-gradient(to top, var(--color-card-bg) 5%, transparent 100%)" }}
          />
        )}

        {isTruncated && (
          <div className="pt-4">
            <button
              type="button"
              onClick={onToggleExpanded}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-theme-accent/10 hover:bg-theme-accent/20 border border-theme-accent/25 text-xs font-bold text-theme-accent transition"
            >
              {expanded ? (
                <>
                  <FaChevronUp className="text-[9px]" /> Collapse Long Article
                </>
              ) : (
                <>
                  <FaChevronDown className="text-[9px]" /> Read Full Extracted Page ({stats.wordCount.toLocaleString()} words)
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
