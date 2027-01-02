"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import PhotoCarousel, {
  type CarouselPhoto,
} from "@/components/ui/PhotoCarousel";
import { cn } from "@/utils";

interface PetPhotoGalleryProps {
  photos: CarouselPhoto[];
  alt: string;
  dimmed?: boolean;
}

const PetPhotoGallery: React.FC<PetPhotoGalleryProps> = ({
  photos,
  alt,
  dimmed = false,
}) => {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const count = photos.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const active = count > 0 ? photos[safeIndex] : null;

  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  const showPrev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const showNext = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft" && count > 1) {
        event.preventDefault();
        showPrev();
      } else if (event.key === "ArrowRight" && count > 1) {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, count, closeLightbox, showPrev, showNext]);

  if (count === 0 || !active) return null;

  return (
    <div className="space-y-3">
      <div
        onClick={openLightbox}
        className={cn(
          "relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl bg-gray-100 shadow-lg ring-1 ring-gray-200/70",
          dimmed && "opacity-90",
        )}
      >
        <PhotoCarousel
          photos={photos}
          alt={alt}
          autoplayMs={lightboxOpen ? 0 : 5000}
          activeIndex={safeIndex}
          onActiveIndexChange={setIndex}
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          showDots
        />
        <button
          ref={triggerRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openLightbox();
          }}
          aria-label="Open photo in full size"
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {count > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {photos.map((photo, i) => (
            <li key={photo.id ?? photo.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === safeIndex}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-xl bg-gray-100 transition-all",
                  i === safeIndex
                    ? "ring-2 ring-pink-500 ring-offset-2"
                    : "ring-1 ring-gray-200 hover:ring-pink-300",
                )}
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 10vw, 20vw"
                  className={cn(
                    "object-cover transition-opacity",
                    i === safeIndex
                      ? "opacity-100"
                      : "opacity-80 hover:opacity-100",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {lightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo ${safeIndex + 1} of ${count}: ${alt}`}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label="Close full-size photo"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5 sm:h-11 sm:w-11"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:h-11 sm:w-11"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[85vh] w-full max-w-6xl"
            >
              <Image
                src={active.url}
                alt={alt}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

            {count > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {safeIndex + 1} / {count}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default PetPhotoGallery;
