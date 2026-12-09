import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import { gymConfig, type GallerySlot } from '../config/gymConfig';
import { RevealOnScroll } from './RevealOnScroll';

interface GalleryTileProps {
  item: GallerySlot;
  featured?: boolean;
  onOpenLightbox: () => void;
}

function GalleryTile({ item, featured = false, onOpenLightbox }: GalleryTileProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.imageUrl && !item.isPlaceholder && !imgFailed) {
    return (
      <figure
        className={`lux-card lux-card-hover group relative overflow-hidden rounded-2xl ${
          featured ? 'sm:col-span-2 lg:col-span-2' : ''
        }`}
      >
        <button
          type="button"
          onClick={onOpenLightbox}
          aria-label={`View full size: ${item.label}`}
          className={`relative block w-full cursor-pointer overflow-hidden bg-[#0A0A0E] text-left ${
            featured ? 'aspect-[16/10]' : 'aspect-[4/3]'
          }`}
        >
          <img
            src={item.imageUrl}
            alt={item.caption}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
              item.objectPosition === 'top' ? 'object-top' : 'object-center'
            }`}
          />

          {/* Editorial vignette & deepened bottom caption scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_54px_rgba(0,0,0,0.68)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/95 via-[#050507]/35 to-black/20 transition-opacity duration-300"
          />

          {/* Subtle top-right expand affordance on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-[#FAFAFA] opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#E11D48]" />
          </span>

          {/* Clean Editorial Typography Overlay */}
          <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="font-display text-xl tracking-wide text-[#FAFAFA] sm:text-2xl">
              {item.label}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#D4D4D8]/90">
              {item.caption}
            </p>
          </figcaption>
        </button>
      </figure>
    );
  }

  return (
    <figure className="flex flex-col justify-between rounded-2xl border border-dashed border-white/15 bg-[#0C0C10]/60 p-5 backdrop-blur-md">
      <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-white/[0.07] bg-[#08080B] p-4 text-center">
        <Camera className="h-6 w-6 text-[#71717A]" aria-hidden="true" />
        <span className="mt-2.5 text-xs font-semibold text-[#D4D4D8]">
          {item.label}
        </span>
        <span className="mt-1 text-[11px] text-[#71717A]">
          Real Gym Photo Pending
        </span>
      </div>
      <figcaption className="mt-3 text-xs leading-relaxed text-[#A1A1AA]">
        {item.caption}
      </figcaption>
    </figure>
  );
}

/**
 * Editorial 10-card real Gym Gallery with darkened edges, smooth hover zoom,
 * crisp typography overlays, and luxury obsidian photo lightbox.
 */
export function ReviewsGallerySection() {
  const realPhotos = gymConfig.gallery.items.filter(
    (item) => !item.isPlaceholder && Boolean(item.imageUrl)
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % realPhotos.length
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + realPhotos.length) % realPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, realPhotos.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? realPhotos[lightboxIndex] : null;

  return (
    <section
      id="reviews-gallery"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050507] py-16 sm:py-24"
    >
      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow-label">Editorial Gym Gallery</p>
            <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
              Inside {gymConfig.identity.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {gymConfig.gallery.sectionNote}
            </p>
          </div>

          {realPhotos.length > 0 && (
            <p className="tabular-nums text-xs font-medium text-[#A1A1AA]">
              {realPhotos.length} Unique Gym Photos
            </p>
          )}
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {gymConfig.gallery.items.map((slot, index) => {
            const realIdx = realPhotos.findIndex((p) => p.id === slot.id);
            const isFeatured =
              gymConfig.gallery.items.length === 10 && index < 2;

            return (
              <GalleryTile
                key={slot.id}
                item={slot}
                featured={isFeatured}
                onOpenLightbox={() => {
                  if (realIdx >= 0) setLightboxIndex(realIdx);
                }}
              />
            );
          })}
        </div>
      </RevealOnScroll>

      {/* Luxury Obsidian Photo Lightbox Modal */}
      {activeLightboxItem && activeLightboxItem.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.label}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="lux-card relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-display text-xl tracking-wide text-[#FAFAFA]">
                  {activeLightboxItem.label}
                </p>
                <p className="truncate text-xs text-[#A1A1AA]">
                  {activeLightboxItem.caption}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="tabular-nums text-xs text-[#A1A1AA]">
                  {(lightboxIndex ?? 0) + 1} / {realPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo viewer"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#FAFAFA] hover:border-[#E11D48]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-[#050507] p-2 sm:p-4">
              <img
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.caption}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
              />

              {realPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + realPhotos.length) % realPhotos.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/80 text-[#FAFAFA] backdrop-blur-md hover:border-[#E11D48]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % realPhotos.length
                      )
                    }
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/80 text-[#FAFAFA] backdrop-blur-md hover:border-[#E11D48]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
