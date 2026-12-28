"use client";

import React, { useState } from "react";
import { BookMarked, Code2, Layers, X } from "lucide-react";
import type { WritingItem, WritingShelf } from "@/types/portfolio";

const SHELF_META: Record<
  WritingShelf,
  { title: string; subtitle: string; icon: typeof BookMarked }
> = {
  ekta: {
    title: "Ekta Chapters",
    subtitle: "Theory → Mathematics → Code",
    icon: BookMarked,
  },
  lab_notebook: {
    title: "Lab Notebooks",
    subtitle: "Google Colab Deep Learning Labs",
    icon: Code2,
  },
  visual_explainer: {
    title: "Visual Explainers",
    subtitle: "Draw.io Architecture Diagrams",
    icon: Layers,
  },
  blog: {
    title: "Research Essays",
    subtitle: "Long-form technical articles",
    icon: BookMarked,
  },
  reading_list: {
    title: "Reading List",
    subtitle: "Annotated paper notes",
    icon: BookMarked,
  },
};

export function WritingClient({ items }: { items: WritingItem[] }) {
  const [activeNote, setActiveNote] = useState<WritingItem | null>(null);

  const shelvesOrder: WritingShelf[] = [
    "ekta",
    "lab_notebook",
    "visual_explainer",
    "blog",
    "reading_list",
  ];

  // Strictly hide any empty shelf
  const nonEmptyShelves = shelvesOrder.filter((shelf) =>
    items.some((item) => item.shelf === shelf)
  );

  return (
    <div className="space-y-12">
      {nonEmptyShelves.map((shelfKey) => {
        const meta = SHELF_META[shelfKey];
        const Icon = meta.icon;
        const shelfItems = items.filter((i) => i.shelf === shelfKey);

        return (
          <section key={shelfKey} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <Icon className="h-5 w-5 text-accent" />
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {meta.title}
                </h2>
              </div>
              <span className="font-mono text-xs text-ink-muted">
                {meta.subtitle}
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {shelfItems.map((entry) => (
                <article
                  key={entry.id}
                  className="academic-card flex flex-col justify-between p-6"
                >
                  <div className="space-y-2.5">
                    <h3 className="font-editorial text-xl font-semibold text-ink">
                      {entry.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {entry.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {entry.content_md && (
                    <div className="mt-4 pt-3 border-t border-border">
                      <button
                        type="button"
                        onClick={() => setActiveNote(entry)}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Read note details →
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeNote.title}
        >
          <div className="academic-card w-full max-w-xl p-6 shadow-editorial-dark">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-accent">
                  {SHELF_META[activeNote.shelf].title}
                </p>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-ink">
                  {activeNote.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close note"
                className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink">
              {activeNote.summary}
            </p>
            {activeNote.content_md && (
              <div className="mt-4 rounded-xl border border-border bg-surface-elevated p-4 text-sm leading-relaxed text-ink-muted">
                {activeNote.content_md}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
