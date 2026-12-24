"use client";

import { useState } from "react";
import BlogPhoto from "@/components/BlogPhoto";

/**
 * Single photo in a blog post. On wide screens it floats right at ~44% width so the text wraps
 * beside it (see `.blog-fig` in globals.css); once the file loads, landscape photos switch to
 * full width (`.is-wide`), where floating them would leave only a sliver of text.
 */
export default function BlogFigure({ index, url, caption }: { index: number; url: string; caption: string }) {
  const [wide, setWide] = useState(false);
  return (
    <figure className={`blog-fig${wide ? " is-wide" : ""}`}>
      <div className="card" style={{ borderRadius: 16, overflow: "hidden", boxShadow: "4px 4px 0 var(--ink)" }}>
        <BlogPhoto index={index} url={url} alt={caption} sizes="(max-width: 760px) 100vw, 720px" onSize={(w, h) => setWide(w > h * 1.15)} />
      </div>
      <figcaption style={{ marginTop: 9, fontSize: 12.5, fontWeight: 600, color: "var(--muted-3)" }}>{caption}</figcaption>
    </figure>
  );
}
