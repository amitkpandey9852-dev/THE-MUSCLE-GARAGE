import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Quote,
  X,
} from 'lucide-react';
import { gymConfig, type GallerySlot } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';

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
        className={`group overflow-hidden rounded-lg border border-[#27272E] bg-[#141417] ${
          featured ? 'sm:col-span-2 lg:col-span-2' : ''
        }`}
      >
        <button
          type="button"
          onClick={onOpenLightbox}
          aria-label={`View full size: ${item.label}`}
          className={`relative block w-full cursor-pointer overflow-hidden bg-[#1B1B20] text-left ${
            featured ? 'aspect-[16/10]' : 'aspect-[4/3]'
          }`}
        >
          <img
            src={item.imageUrl}
            alt={item.caption}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              item.objectPosition === 'top' ? 'object-top' : 'object-center'
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/70 via-transparent to-transparent opacity-80"
          />
        </button>
        <figcaption className="p-4">
          <p className="text-xs font-semibold text-[#FAFAFA]">{item.label}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
            {item.caption}
          </p>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="flex flex-col justify-between rounded-lg border border-dashed border-[#3F3F46] bg-[#141417]/70 p-5">
      <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-md border border-[#27272E] bg-[#101013] p-4 text-center">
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
 * Displays the real Gym Gallery (with tap-to-zoom lightbox viewer) and
 * clearly marked Member Reviews placeholder cards (zero invented reviews).
 */
export function ReviewsGallerySection() {
  const realPhotos = gymConfig.gallery.items.filter(
    (item) => !item.isPlaceholder && Boolean(item.imageUrl)
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const shareExperienceUrl = buildWhatsAppUrl(
    `Hi ${gymConfig.identity.name}, I visited the gym and would like to share a review or ask a question.`
  );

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
      className="border-b border-[#27272E] bg-[#0A0A0B] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Gallery Subsection */}
        <div>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
                Gym Gallery
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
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

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>

        {/* Member Reviews Subsection — hidden until real reviews are added */}
        {gymConfig.reviews.items.filter((r) => !r.isPlaceholder).length > 0 && (
          <>
            <div className="my-14 border-t border-[#27272E] sm:my-18" />

            <div>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
                    Member Reviews
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-4xl">
                    Real Feedback From Local Members
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    {gymConfig.reviews.sectionNote}
                  </p>
                </div>

                <a
                  href={shareExperienceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#141417] px-4 py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#71717A] hover:bg-[#1B1B20]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                  <span>Send Feedback on WhatsApp</span>
                </a>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {gymConfig.reviews.items
                  .filter((review) => !review.isPlaceholder)
                  .map((review) => (
                    <article
                      key={review.id}
                      className="flex flex-col justify-between rounded-lg border border-[#27272E] bg-[#141417] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
                          <Quote className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
                          “{review.quote}”
                        </p>
                      </div>

                      <div className="mt-6 border-t border-[#27272E] pt-4">
                        <p className="text-sm font-semibold text-[#FAFAFA]">
                          {review.reviewerName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#71717A]">
                          {review.memberContext}
                        </p>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Full-Screen Photo Lightbox Modal */}
      {activeLightboxItem && activeLightboxItem.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.label}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0B]/95 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#27272E] bg-[#141417]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#27272E] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#FAFAFA]">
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
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#1B1B20] text-[#FAFAFA] hover:border-[#E11D48]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-[#0A0A0B] p-2 sm:p-4">
              <img
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.caption}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full rounded object-contain"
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
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#0A0A0B]/90 text-[#FAFAFA] hover:border-[#E11D48]"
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
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#0A0A0B]/90 text-[#FAFAFA] hover:border-[#E11D48]"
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
