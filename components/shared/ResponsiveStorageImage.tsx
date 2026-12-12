"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { canOptimizeImage } from "@/lib/utils/imageDelivery";

// A failed optimizer request must not hide an otherwise reachable original image.
export default function ResponsiveStorageImage({ src, onError, ...props }: ImageProps & { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const optimized = canOptimizeImage(src) && failedSrc !== src;
  return (
    <Image
      {...props}
      src={src}
      unoptimized={!optimized}
      onError={(event) => {
        if (optimized) setFailedSrc(src);
        else onError?.(event);
      }}
    />
  );
}
