"use client";

import Image from "next/image";
import { useLightbox } from "@/components/Lightbox";

/**
 * Blog photo shown whole at its own aspect ratio (no cropping), capped at 75% of the viewport
 * height so very tall posters stay scrollable; clicking opens the enclosing LightboxProvider.
 *
 * The width/height props only reserve a square box until the file loads: next/image renders
 * them as attributes, which browsers map to `aspect-ratio: auto w / h`, so the real ratio wins.
 */
export default function BlogPhoto({
  index,
  url,
  alt,
  priority,
  sizes = "(max-width: 760px) 100vw, 720px",
  onSize,
}: {
  index: number;
  url: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  /** Called with the file's natural size once it loads. */
  onSize?: (width: number, height: number) => void;
}) {
  const open = useLightbox();
  return (
    <button
      type="button"
      onClick={() => open(index)}
      aria-label={`Perbesar foto: ${alt}`}
      style={{ display: "block", width: "100%", padding: 0, border: 0, background: "var(--bg)", cursor: "zoom-in" }}
    >
      <Image
        src={url}
        alt={alt}
        width={1000}
        height={1000}
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        onLoad={onSize ? (e) => onSize(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight) : undefined}
        style={{ display: "block", width: "100%", height: "auto", maxHeight: "75vh", objectFit: "contain" }}
      />
    </button>
  );
}
