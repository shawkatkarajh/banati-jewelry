"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image that fades in once loaded, over the soft cream placeholder (#F3ECE4)
 * set on its wrapper, so photos never "pop" in.
 * The transition covers opacity (fade-in) and transform (hover zoom set by the parent).
 * `data-fade-img` lets the <noscript> rule in the layout show it if JavaScript is off.
 */
export default function FadeImage({ className = "", onLoad, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      {...props}
      alt={alt}
      data-fade-img=""
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      className={`${className} [transition:opacity_700ms_ease-out,transform_800ms_cubic-bezier(0.22,1,0.36,1)] ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
