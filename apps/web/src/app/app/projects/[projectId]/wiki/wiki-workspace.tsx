"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { WikiPage } from "@bolder/shared";
import { Markdown } from "@/components/markdown";
import { createWikiPage, removeWikiPage, updateWikiPage } from "./actions";

const WIKI_LINK_PREFIX = "#wiki-page/";
const WIKI_LINK_PATTERN = /\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g;

type WikiMarkdownNode = {
  type: string;
  value?: string;
  url?: string;
  children?: WikiMarkdownNode[];
};

function remarkWikiLinks() {
  return (tree: unknown) => {
    function visit(node: WikiMarkdownNode) {
      if (!node.children) return;
      const children: WikiMarkdownNode[] = [];

      for (const child of node.children) {
        if (child.type !== "text" || typeof child.value !== "string") {
          // Avoid producing invalid nested anchors inside a normal Markdown link.
          if (child.type !== "link") visit(child);
          children.push(child);
          continue;
        }

        let cursor = 0;
        WIKI_LINK_PATTERN.lastIndex = 0;
        for (const match of child.value.matchAll(WIKI_LINK_PATTERN)) {
          const start = match.index;
          const title = match[1]?.trim() ?? "";
          if (!title) continue;
          if (start > cursor)
            children.push({ type: "text", value: child.value.slice(cursor, start) });
          const label = match[2]?.trim() || title;
          children.push({
            type: "link",
            url: `${WIKI_LINK_PREFIX}${encodeURIComponent(title)}`,
            children: [{ type: "text", value: label }],
          });
          cursor = start + match[0].length;
        }
        if (cursor === 0) children.push(child);
        else if (cursor < child.value.length)
          children.push({ type: "text", value: child.value.slice(cursor) });
      }

      node.children = children;
    }

    visit(tree as WikiMarkdownNode);
  };
}

function MarkdownPreview({
  content,
  pages,
  projectId,
  showEmptyHint = false,
}: {
  content: string;
  pages: WikiPage[];
  projectId: string;
  showEmptyHint?: boolean;
}) {
  if (!content.trim())
    return (
      <div className="markdown-body wiki-markdown">
        {showEmptyHint ? <p className="wiki-empty-preview">Nothing to preview yet.</p> : null}
      </div>
    );

  return (
    <Markdown
      className="wiki-markdown"
      remarkPlugins={[remarkWikiLinks]}
      components={{
        a: ({ href, children, node: _node, ...props }) => {
          if (href?.startsWith(WIKI_LINK_PREFIX)) {
            const title = decodeURIComponent(href.slice(WIKI_LINK_PREFIX.length));
            const target = pages.find((page) => page.title === title);
            return target ? (
              <Link href={`/app/projects/${projectId}/wiki?page=${target.id}`}>{children}</Link>
            ) : (
              <span className="wiki-unresolved-link" title="Page not found">
                {children}
              </span>
            );
          }
          return (
            <a {...props} href={href} target="_blank" rel="noreferrer noopener">
              {children}
            </a>
          );
        },
      }}
    >
      {content}
    </Markdown>
  );
}

export function WikiWorkspace({
  projectId,
  initialPages,
  selectedPageId,
}: {
  projectId: string;
  initialPages: WikiPage[];
  selectedPageId?: number;
}) {
  const [pages, setPages] = useState(initialPages);
  const [activePageId, setActivePageId] = useState<number | null>(
    selectedPageId ?? initialPages[0]?.id ?? null,
  );
  const lastRoutePageId = useRef(selectedPageId);
  const selected = pages.find((page) => page.id === activePageId);
  const [title, setTitle] = useState(selected?.title ?? "");
  const [content, setContent] = useState(selected?.content ?? "");
  const [editing, setEditing] = useState(!selected);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [markdownHelpOpen, setMarkdownHelpOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    if (lastRoutePageId.current === selectedPageId) return;
    lastRoutePageId.current = selectedPageId;
    const nextId = selectedPageId ?? initialPages[0]?.id ?? null;
    const nextPage = initialPages.find((page) => page.id === nextId);
    setActivePageId(nextId);
    if (nextPage) {
      setTitle(nextPage.title);
      setContent(nextPage.content);
      setEditing(false);
      setConfirmingDelete(false);
      setError("");
    }
  }, [initialPages, selectedPageId]);

  function selectPage(page: WikiPage) {
    setActivePageId(page.id);
    setTitle(page.title);
    setContent(page.content);
    setEditing(false);
    setConfirmingDelete(false);
    setError("");
  }
  function save() {
    if (!title.trim()) {
      setError("Give this page a title.");
      return;
    }
    startTransition(async () => {
      try {
        if (selected) {
          const result = await updateWikiPage(projectId, selected.id, {
            title: title.trim(),
            content,
          });
          const page = (result as { page: WikiPage }).page;
          setPages((current) => current.map((item) => (item.id === page.id ? page : item)));
        } else {
          const result = await createWikiPage(projectId, { title: title.trim(), content });
          const page = (result as { page: WikiPage }).page;
          setPages((current) => [...current, page]);
          setActivePageId(page.id);
        }
        setEditing(false);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to save page.");
      }
    });
  }
  function addPage() {
    setActivePageId(null);
    setTitle("");
    setContent("");
    setEditing(true);
    setError("");
  }
  function deletePage() {
    if (!selected) return;
    startTransition(async () => {
      try {
        await removeWikiPage(projectId, selected.id);
        const remaining = pages.filter((page) => page.id !== selected.id);
        setPages(remaining);
        setActivePageId(remaining[0]?.id ?? null);
        setTitle(remaining[0]?.title ?? "");
        setContent(remaining[0]?.content ?? "");
        setEditing(!remaining.length);
        setConfirmingDelete(false);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to delete page.");
      }
    });
  }

  return (
    <section className="wiki-workspace" aria-label="Project wiki">
      <aside className="wiki-page-list">
        <div className="wiki-list-heading">
          <div>
            <h1>Wiki</h1>
            <p>Markdown knowledge base</p>
            <span className="wiki-page-count">
              {pages.length} {pages.length === 1 ? "page" : "pages"} in this project
            </span>
          </div>
          <button type="button" onClick={addPage} aria-label="Create page">
            ＋
          </button>
        </div>
        <nav aria-label="Wiki pages">
          {pages.map((page) => (
            <Link
              key={page.id}
              href={`/app/projects/${projectId}/wiki?page=${page.id}`}
              onClick={() => selectPage(page)}
              aria-current={page.id === selected?.id ? "page" : undefined}
            >
              {page.title}
            </Link>
          ))}
        </nav>
        {!pages.length && (
          <p className="wiki-list-empty">Create the first page for this project.</p>
        )}
      </aside>
      <div className="wiki-editor-pane">
        {selected || editing ? (
          <>
            <div className="wiki-toolbar">
              {editing ? (
                <input
                  aria-label="Page title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Page title"
                />
              ) : (
                <h2>{selected?.title}</h2>
              )}
              <div className="wiki-actions">
                <button
                  type="button"
                  className="wiki-help-button"
                  aria-label="Markdown help"
                  aria-haspopup="dialog"
                  onClick={() => setMarkdownHelpOpen(true)}
                >
                  ?
                </button>
                {editing ? (
                  <>
                    <button type="button" onClick={save} disabled={pending}>
                      Save
                    </button>
                    {selected && (
                      <button
                        type="button"
                        className="wiki-secondary"
                        onClick={() => selectPage(selected)}
                      >
                        Cancel
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingDelete(false);
                        setEditing(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="wiki-secondary"
                      onClick={() => setConfirmingDelete(true)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
            {editing ? (
              <div className="wiki-edit-grid">
                <label>
                  Markdown
                  <textarea
                    aria-label="Markdown content"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder={"# Project notes\n\nLink another page with [[Page title]]."}
                  />
                </label>
                <div>
                  <span className="wiki-preview-label">Preview</span>
                  <MarkdownPreview
                    content={content}
                    pages={pages}
                    projectId={projectId}
                    showEmptyHint
                  />
                </div>
              </div>
            ) : (
              <article className="wiki-reading">
                <MarkdownPreview
                  content={selected?.content ?? ""}
                  pages={pages}
                  projectId={projectId}
                />
              </article>
            )}
            {error && (
              <p role="alert" className="wiki-error">
                {error}
              </p>
            )}
            {confirmingDelete && selected && (
              <div
                className="wiki-delete-confirmation"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="wiki-delete-title"
              >
                <div>
                  <h3 id="wiki-delete-title">Delete “{selected.title}”?</h3>
                  <p>This page will be permanently deleted.</p>
                </div>
                <div className="wiki-actions">
                  <button type="button" onClick={deletePage} disabled={pending}>
                    {pending ? "Deleting…" : "Confirm deletion"}
                  </button>
                  <button
                    type="button"
                    className="wiki-secondary"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={pending}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {markdownHelpOpen && (
              <div
                className="wiki-help-backdrop"
                role="presentation"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setMarkdownHelpOpen(false);
                }}
              >
                <section
                  className="wiki-help-dialog"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="wiki-help-title"
                >
                  <div className="wiki-help-heading">
                    <div>
                      <p>QUICK REFERENCE</p>
                      <h2 id="wiki-help-title">Markdown help</h2>
                    </div>
                    <button
                      type="button"
                      aria-label="Close Markdown help"
                      onClick={() => setMarkdownHelpOpen(false)}
                    >
                      ×
                    </button>
                  </div>
                  <dl className="wiki-help-list">
                    <div>
                      <dt>Title</dt>
                      <dd>
                        <code># Project overview</code>
                        <span>
                          Use one to six # characters; more characters create smaller headings.
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt>Bold</dt>
                      <dd>
                        <code>**important text**</code>
                        <span>Use ** or __ around text to make it bold.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Italic</dt>
                      <dd>
                        <code>_emphasized text_</code>
                        <span>Use _ or * around text to make it italic.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Bullet list</dt>
                      <dd>
                        <code>- First item</code>
                        <span>Start each item with - and a space.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Wiki link</dt>
                      <dd>
                        <code>[[Architecture]]</code>
                        <span>Links to a page with that exact title in this project.</span>
                        <code>[[Architecture|project notes]]</code>
                        <span>Text after the | becomes the visible link label.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Web link</dt>
                      <dd>
                        <code>[Bolder](https://example.com)</code>
                        <span>Use a label in brackets and a URL in parentheses.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Code block</dt>
                      <dd>
                        <pre className="wiki-help-code-sample">
                          <code>{"```\nconst value = 42;\n```"}</code>
                        </pre>
                        <span>Put the opening and closing triple backticks on separate lines.</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Quote</dt>
                      <dd>
                        <code>&gt; A useful note</code>
                        <span>Start a line with &gt; and a space.</span>
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            )}
          </>
        ) : (
          <div className="wiki-empty-state">
            <h2>Project knowledge, together</h2>
            <p>Create Markdown pages and connect them with wiki links.</p>
            <button type="button" onClick={addPage}>
              Create a page
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
