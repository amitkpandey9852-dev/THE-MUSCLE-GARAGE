import { useState } from 'react';
import { ChevronLeft, ChevronRight, Dumbbell, ImageOff } from 'lucide-react';
import { gymConfig, type FacilityItem } from '../config/gymConfig';

interface FacilityCardProps {
  facility: FacilityItem;
  featuredSpan?: boolean;
}

function FacilityCard({ facility, featuredSpan = false }: FacilityCardProps) {
  const photos =
    facility.images && facility.images.length > 0
      ? facility.images
      : facility.imageUrl
        ? [{ url: facility.imageUrl, alt: facility.imageAlt || facility.title }]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  if (facility.isPlaceholder) {
    return (
      <article className="flex flex-col justify-between rounded-lg border border-dashed border-[#3F3F46] bg-[#141417]/60 p-6">
        <div>
          <p className="tabular-nums text-xs font-medium text-[#A1A1AA]">
            {facility.index}. Editable Placeholder Slot
          </p>
          <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#E4E4E7]">
            {facility.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            {facility.description}
          </p>
        </div>
        {facility.placeholderHint && (
          <p className="mt-6 border-t border-[#27272E] pt-3 text-xs text-[#71717A]">
            {facility.placeholderHint}
          </p>
        )}
      </article>
    );
  }

  const currentPhoto = photos[activeIndex] ?? photos[0];
  const hasMultiplePhotos = photos.length > 1;
  const isCurrentFailed = currentPhoto ? Boolean(failedUrls[currentPhoto.url]) : true;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <article
      className={`group overflow-hidden rounded-lg border border-[#27272E] bg-[#141417] ${
        featuredSpan ? 'lg:col-span-1' : ''
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1B1B20]">
        {currentPhoto && !isCurrentFailed ? (
          <img
            src={currentPhoto.url}
            alt={currentPhoto.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [currentPhoto.url]: true }))
            }
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
              currentPhoto.objectPosition === 'top' ? 'object-top' : 'object-center'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#1B1B20] p-6 text-center text-[#71717A]">
            {isCurrentFailed ? (
              <ImageOff className="h-7 w-7" aria-hidden="true" />
            ) : (
              <Dumbbell className="h-7 w-7" aria-hidden="true" />
            )}
            <span className="text-xs">{facility.title}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141417] via-transparent to-transparent opacity-70"
        />

        {hasMultiplePhotos && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${facility.title} photo`}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#0A0A0B]/85 text-[#FAFAFA] transition-colors hover:border-[#E11D48] hover:bg-[#0A0A0B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${facility.title} photo`}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#0A0A0B]/85 text-[#FAFAFA] transition-colors hover:border-[#E11D48] hover:bg-[#0A0A0B]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="tabular-nums pointer-events-none absolute bottom-3 right-3 rounded bg-[#0A0A0B]/85 px-2 py-0.5 text-[11px] font-medium text-[#E4E4E7]">
              {activeIndex + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {/* Clickable Thumbnail Strip for Multi-Photo Facilities */}
      {hasMultiplePhotos && (
        <div
          className={`grid gap-2 border-b border-[#27272E] bg-[#101013] px-4 py-3 ${
            photos.length === 2
              ? 'grid-cols-2'
              : photos.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-4'
          }`}
        >
          {photos.map((photo, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={photo.url}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${facility.title} photo ${idx + 1}`}
                aria-pressed={isActive}
                className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded border transition-all ${
                  isActive
                    ? 'border-[#E11D48] opacity-100'
                    : 'border-[#27272E] opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover ${
                    photo.objectPosition === 'top' ? 'object-top' : 'object-center'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
          <span className="tabular-nums font-semibold text-[#E11D48]">
            {facility.index}.
          </span>
          <span>Confirmed Facility</span>
          {hasMultiplePhotos && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#D4D4D8]">
                {photos.length} Real Gym Photos
              </span>
            </>
          )}
          {facility.isSampleVisual && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#71717A]">
                Sample photo (replace with your gym photo in config)
              </span>
            </>
          )}
        </div>

        <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
          {facility.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
          {facility.description}
        </p>
      </div>
    </article>
  );
}

/**
 * Displays confirmed gym facilities (Weights & Cardio) in a prominent visual pair
 * followed by clearly marked placeholder tiles for any future services/amenities.
 */
export function FacilitiesSection() {
  const confirmedFacilities = gymConfig.facilities.filter((f) => !f.isPlaceholder);
  const placeholderFacilities = gymConfig.facilities.filter((f) => f.isPlaceholder);

  return (
    <section
      id="facilities"
      className="border-b border-[#27272E] bg-[#0A0A0B] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
            Facilities &amp; Services
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
            Built for Consistent Strength &amp; Cardio Training
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Focused training floor equipped with heavy-duty strength machines, free weights, and cardio gear in Salempur, Surajgarha.
          </p>
        </div>

        {/* Confirmed Facilities Row */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {confirmedFacilities.map((facility) => (
            <FacilityCard key={facility.id} facility={facility} featuredSpan />
          ))}
        </div>

        {/* Clearly Marked Placeholder Slots */}
        {placeholderFacilities.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {placeholderFacilities.map((facility) => (
              <FacilityCard key={facility.id} facility={facility} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
