"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { GalleryCollection } from "@/types";

export type GalleryPhoto = {
  id: string;
  title: string;
  caption: string;
  alt: string;
  src: string;
  collection: GalleryCollection;
  collectionLabel: string;
  dateLabel: string | null;
  eventHref: string | null;
};

export function GalleryGrid({ photos, collections }: { photos: GalleryPhoto[]; collections: { value: GalleryCollection; label: string }[] }) {
  const [filter, setFilter] = useState<GalleryCollection | "all">("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const shown = filter === "all" ? photos : photos.filter((p) => p.collection === filter);
  const current = openIndex === null ? null : shown[openIndex];

  const open = (i: number, el: HTMLElement) => {
    lastTrigger.current = el;
    setOpenIndex(i);
  };
  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((i) => (i === null || shown.length === 0 ? i : (i + delta + shown.length) % shown.length));
    },
    [shown.length],
  );

  // Native <dialog> gives us a focus trap, Esc-to-close and an inert background.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openIndex !== null && !d.open) d.showModal();
  }, [openIndex]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      setOpenIndex(null);
      lastTrigger.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  return (
    <div>
      {collections.length > 1 && (
        <div role="group" aria-label="Filter photos by collection" className="flex flex-wrap gap-2">
          {[{ value: "all" as const, label: "All photos" }, ...collections].map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={filter === c.value}
              onClick={() => setFilter(c.value)}
              className={cn(
                "border px-4 py-2 text-sm font-semibold transition-colors",
                filter === c.value ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-ink-soft" role="status" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "photo" : "photos"}.
      </p>

      <ul className="mt-6 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
        {shown.map((p, i) => (
          <li key={p.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group relative block w-full overflow-hidden bg-ivory-deep text-left"
              aria-label={`Open larger view: ${p.title}`}
              aria-haspopup="dialog"
            >
              <Image src={p.src} alt={p.alt} width={800} height={600} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/85 to-transparent p-4 pt-10 text-sm font-semibold text-white">{p.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current ? `Photo viewer: ${current.title}` : "Photo viewer"}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        className="m-auto h-[min(92vh,60rem)] w-[min(96vw,72rem)] max-w-none border-0 bg-navy-deep p-0 text-white backdrop:bg-black/80"
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 px-5 py-3">
              <p className="text-sm text-periwinkle-soft" aria-live="polite">
                {(openIndex ?? 0) + 1} of {shown.length} · {current.collectionLabel}
              </p>
              <button type="button" onClick={close} className="inline-flex items-center gap-2 px-2 py-1 text-sm font-semibold text-white hover:text-gold-soft" autoFocus>
                <Icon name="close" size={18} /> Close
              </button>
            </div>
            <div className="relative min-h-0 flex-1 bg-black">
              <Image key={current.id} src={current.src} alt={current.alt} fill sizes="96vw" className="object-contain" />
              {shown.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 bg-navy-deep/80 p-3 text-white hover:bg-navy">
                    <Icon name="chevronLeft" size={22} />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 bg-navy-deep/80 p-3 text-white hover:bg-navy">
                    <Icon name="chevronRight" size={22} />
                  </button>
                </>
              )}
            </div>
            <div className="border-t border-white/15 px-5 py-4">
              <p className="font-display text-xl font-semibold">{current.title}</p>
              <p className="mt-1 text-sm text-periwinkle-soft">
                {current.caption}
                {current.dateLabel ? ` · ${current.dateLabel}` : ""}
              </p>
              {current.eventHref && (
                <a href={current.eventHref} className="mt-2 inline-block text-sm font-semibold text-gold-soft underline underline-offset-2">
                  See the related performance
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
