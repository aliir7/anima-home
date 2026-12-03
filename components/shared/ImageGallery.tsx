"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import { cn } from "@/lib/utils/utils";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type ImageGalleryProps = {
  images: string[];
  title?: string;
};

const lightboxControl = "flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition-colors";

function ImageGallery({ images, title }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;
  const closeLightbox = () => setSelectedIndex(null);

  const showPrev = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((prev) => (prev! > 0 ? prev! - 1 : images.length - 1));
    }
  };

  const showNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((prev) => (prev! < images.length - 1 ? prev! + 1 : 0));
    }
  };

  return (
    <Dialog open={selectedIndex !== null && Boolean(selectedImage)} onOpenChange={(open) => { if (!open) closeLightbox(); }}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {images.map((img, idx) => {
          const featured = idx === 0;
          return (
            <button
              key={idx}
              type="button"
              onClick={(event) => {
                opener.current = event.currentTarget;
                setSelectedIndex(idx);
              }}
              aria-label={`بزرگ‌نمایی تصویر ${idx + 1}`}
              className={cn(
                "group bg-muted border-border relative block min-w-0 cursor-zoom-in overflow-hidden rounded-xl border focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 md:rounded-2xl",
                featured ? "col-span-full aspect-4/3 md:aspect-16/9" : "aspect-4/3",
              )}
            >
              <Image
                src={getStorageUrl(img)}
                alt={title ? `${title} - تصویر ${idx + 1}` : `تصویر ${idx + 1}`}
                fill
                loading={featured ? "eager" : "lazy"}
                sizes={featured ? "(min-width: 1280px) 1136px, calc(100vw - 40px)" : "(min-width: 768px) 25vw, 50vw"}
                unoptimized
                className={cn("motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]", featured ? "object-contain" : "object-cover")}
              />
              <span aria-hidden="true" className="absolute end-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-black/65 text-white md:end-3 md:bottom-3">
                <Maximize2 className="size-4" />
              </span>
            </button>
          );
        })}
      </div>

      {selectedImage && (
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="max-h-[95dvh] w-full max-w-[calc(100%-1rem)] gap-3 overflow-hidden rounded-2xl border-white/20 bg-neutral-950 p-3 text-white sm:max-w-[min(96vw,1200px)] md:p-4 motion-reduce:animate-none"
        >
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="line-clamp-1 text-sm leading-6 md:text-base">{title || "گالری تصاویر"}</DialogTitle>
            <DialogClose aria-label="بستن گالری" className={lightboxControl}><X aria-hidden="true" className="size-5" /></DialogClose>
          </div>
          <DialogDescription className="sr-only">برای دیدن جزئیات تصویر از قابلیت بزرگ‌نمایی و برای جابه‌جایی از دکمه‌های قبلی و بعدی استفاده کنید.</DialogDescription>
          <div className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-lg">
            <TransformWrapper>
              <TransformComponent>
                <Image
                  src={getStorageUrl(selectedImage)}
                  alt={title ? `${title} - نمای بزرگ تصویر ${(selectedIndex ?? 0) + 1}` : "پیش‌نمایش"}
                  width={1200}
                  height={800}
                  loading="eager"
                  unoptimized
                  className="max-h-[70dvh] w-auto max-w-full object-contain"
                />
              </TransformComponent>
            </TransformWrapper>
          </div>
          <div className="flex items-center justify-center gap-4" dir="rtl">
            {images.length > 1 && <button type="button" onClick={showPrev} aria-label="تصویر قبلی" className={lightboxControl}><ChevronRight aria-hidden="true" className="size-5" /></button>}
            <p aria-live="polite" className="text-sm tabular-nums text-white/85">تصویر {((selectedIndex ?? 0) + 1).toLocaleString("fa-IR")} از {images.length.toLocaleString("fa-IR")}</p>
            {images.length > 1 && <button type="button" onClick={showNext} aria-label="تصویر بعدی" className={lightboxControl}><ChevronLeft aria-hidden="true" className="size-5" /></button>}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

export default ImageGallery;
