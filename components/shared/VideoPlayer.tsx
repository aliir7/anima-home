"use client";

import React from "react";
import ReactPlayer from "react-player";

import { getStorageUrl } from "@/lib/utils/urlUtils";
import { cn } from "@/lib/utils/utils";

type VideoPlayerProps = {
  src: string | string[];
  className?: string;
};

export default function VideoPlayer({ src, className }: VideoPlayerProps) {
  const sources = Array.isArray(src) ? src : [src];

  return (
    <div className={cn("grid gap-4 md:gap-6", sources.length > 1 ? "md:grid-cols-2" : "mx-auto w-full max-w-4xl", className)}>
      {sources.map((videoSrc, index) => (
        <div
          key={index}
          className="border-border bg-card relative aspect-video w-full overflow-hidden rounded-2xl border md:rounded-3xl"
        >
          <ReactPlayer
            src={getStorageUrl(videoSrc)}
            controls
            width="100%"
            height="100%"
          />
        </div>
      ))}
    </div>
  );
}
