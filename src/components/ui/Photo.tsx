import Image from "next/image";
import { cn } from "@/lib/utils";

/** A decorative violin-and-staff placeholder shown when a record has no photograph yet. */
export function PhotoPlaceholder({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-navy", className)} aria-hidden="true">
      <div
        className="absolute inset-x-0 top-1/2 h-14 -translate-y-1/2 opacity-40"
        style={{
          backgroundImage: "repeating-linear-gradient(to bottom, var(--color-periwinkle-soft) 0 1px, transparent 1px 14px)",
        }}
      />
      <svg viewBox="0 0 64 64" className="relative h-1/3 max-h-24 w-auto text-gold-soft" fill="currentColor">
        <path d="M33.2 4.5c.9 0 1.6.7 1.6 1.6V22c3.6.5 6.4 3.1 6.4 6.6 0 1.7-.8 3.1-1.9 4.2 3 1.3 5.2 4 5.2 7.3 0 2.1-.9 3.9-2.3 5.2 2.1 1.6 3.4 4 3.4 6.6 0 4.7-4.7 8.1-12.4 8.1s-12.4-3.4-12.4-8.1c0-2.6 1.3-5 3.4-6.6-1.4-1.3-2.3-3.1-2.3-5.2 0-3.3 2.2-6 5.2-7.3-1.1-1.1-1.9-2.5-1.9-4.2 0-3.5 2.8-6.1 6.4-6.6V6.1c0-.9.7-1.6 1.6-1.6Z" opacity="0.9" />
      </svg>
    </div>
  );
}

/**
 * Responsive, optimized photograph. Always provide meaningful `alt` text (or alt="" ONLY for purely decorative images).
 * Fills its parent, which should set the aspect ratio.
 */
export function Photo({
  src,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  className,
  imgClassName,
  zoom,
}: {
  src: string | null | undefined;
  alt: string | null | undefined;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  zoom?: boolean;
}) {
  if (!src) return <PhotoPlaceholder className={className} />;
  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-ivory-deep", zoom && "zoom-frame", className)}>
      <Image src={src} alt={alt ?? ""} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName)} />
    </div>
  );
}
