"use client";

import { useEffect, useState } from "react";
import { format, getDictionary, type Locale } from "@/lib/i18n";
import { track } from "@/lib/track";

const KEY = "banati-likes";

function readLiked(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function writeLiked(ids: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {
    /* private mode: the heart still works for this visit */
  }
}

/** Heart button with the total like count. Liked pieces are remembered in localStorage. */
export default function LikeButton({
  productId,
  initialCount,
  locale,
  size = "md",
  className = "",
}: {
  productId: string;
  initialCount: number;
  locale: Locale;
  size?: "md" | "lg";
  className?: string;
}) {
  const dict = getDictionary(locale);
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);

  useEffect(() => setLiked(readLiked().has(productId)), [productId]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const ids = readLiked();
    const next = !liked;
    if (next) ids.add(productId);
    else ids.delete(productId);
    writeLiked(ids);
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    track({ type: next ? "LIKE" : "UNLIKE", productId });
  };

  const big = size === "lg";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={format(liked ? dict.product.unlike : dict.product.like, { n: count })}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cream/95 shadow-soft transition-transform duration-200 active:scale-90 motion-reduce:transform-none ${
        big ? "h-12 px-4 text-sm" : "h-11 px-3 text-xs"
      } ${liked ? "text-rose-dark" : "text-charcoal-soft"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className={big ? "h-6 w-6" : "h-5 w-5"} aria-hidden="true">
        <path
          d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.4 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.6 0 5.5 3.7 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"
          fill={liked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
