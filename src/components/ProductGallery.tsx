"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({
  images,
  alt,
  thumbLabel,
}: {
  images: string[];
  alt: string;
  /** e.g. "Image {n}" */
  thumbLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  return (
    <div>
      <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#F3ECE4] shadow-soft">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === index ? alt : ""}
            fill
            priority={i === 0}
            sizes="(min-width: 768px) 50vw, 100vw"
            className={`object-cover [transition:opacity_700ms_ease-out,transform_800ms_cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:!scale-100 ${
              src === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={thumbLabel.replace("{n}", String(i + 1))}
              aria-pressed={i === index}
              className={`relative h-20 w-16 overflow-hidden rounded-2xl transition duration-300 sm:h-24 sm:w-20 ${
                i === index ? "ring-2 ring-gold ring-offset-2 ring-offset-cream" : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
