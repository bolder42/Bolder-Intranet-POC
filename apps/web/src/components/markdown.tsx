"use client";

import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./markdown.css";

type ReactMarkdownProps = ComponentProps<typeof ReactMarkdown>;

export interface MarkdownProps {
  /** Raw markdown source. */
  children: string;
  /** Extra class on the wrapper, for width / spacing tweaks. */
  className?: string | undefined;
  /** Additional syntax extensions for content such as Wiki references. */
  remarkPlugins?: ReactMarkdownProps["remarkPlugins"] | undefined;
  /** Element overrides for content-specific link behavior. */
  components?: ReactMarkdownProps["components"] | undefined;
}

/**
 * Shared Markdown renderer for task descriptions and project Wiki pages.
 *
 * `react-markdown` never interprets raw HTML — there is no `rehype-raw` in
 * this chain — so the rendered output is safe by default and needs no extra
 * sanitiser. `remark-gfm` adds the GitHub extensions (tables, task lists,
 * strikethrough) that people expect from a description box.
 */
export function Markdown({ children, className, remarkPlugins, components }: MarkdownProps) {
  return (
    <div className={["markdown-body", className].filter(Boolean).join(" ")}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(remarkPlugins ?? [])]}
        components={{
          a: ({ node: _node, ...props }) => (
            <a {...props} target="_blank" rel="noreferrer noopener" />
          ),
          ...components,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
