"use client";

import Image from "next/image";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

// Original image stays available at full quality for zooming.
export default function GalleryZoomImage({ src, alt }: { src: string; alt: string }) {
  return (
    <TransformWrapper>
      <TransformComponent>
        <Image src={src} alt={alt} width={1200} height={800} loading="eager" unoptimized className="max-h-[70dvh] w-auto max-w-full object-contain" />
      </TransformComponent>
    </TransformWrapper>
  );
}
