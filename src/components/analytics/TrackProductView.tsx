"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/** Records one PRODUCT_VIEW when a product page opens. */
export default function TrackProductView({ productId }: { productId: string }) {
  useEffect(() => {
    track({ type: "PRODUCT_VIEW", productId });
  }, [productId]);
  return null;
}
