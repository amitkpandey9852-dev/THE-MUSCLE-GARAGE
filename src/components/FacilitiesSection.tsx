import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  ImageOff,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { gymConfig, type FacilityItem } from '../config/gymConfig';
import { RevealOnScroll } from './RevealOnScroll';

interface FacilityBentoCardProps {
  facility: FacilityItem;
  marquee?: boolean;
}

function FacilityBentoCard({ facility, marquee = false }: FacilityBentoCardProps) {
  const photos =
    facility.images && facility.images.length > 0
      ? facility.images
      : facility.imageUrl
        ? [{ url: facility.imageUrl, alt: facility.imageAlt || facility.title }]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const currentPhoto = photos[activeIndex] ?? photos[0];
  const hasMultiplePhotos = photos.length > 1;
  const isCurrentFailed = currentPhoto ? Boolean(failedUrls[currentPhoto.url]) : true;
  const ZoneIcon = facility.id === 'cardio' ? Flame : Dumbbell;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <article className="lux-card lux-card-hover group flex h-full flex-col overflow-hidden rounded-2xl">
      <div
        className={`relative w-full overflow-hidden bg-[#0A0A0E] ${
          marquee ? 'aspect-[16/11] sm:aspect-[16/10]' : 'aspect-[16/10]'
        }`}
      >
        {currentPhoto && !isCurrentFailed ? (
          <img
            src={currentPhoto.url}
            alt={currentPhoto.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [currentPhoto.url]: true }))
            }
            className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
              currentPhoto.objectPosition === 'top' ? 'object-top' : 'object-center'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0C0C10] p-6 text-center text-[#71717A]">
            {isCurrentFailed ? (
              <ImageOff className="h-7 w-7" aria-hidden="true" />
            ) : (
              <ZoneIcon className="h-7 w-7" aria-hidden="true" />
            )}
            <span className="text-xs">{facility.title}</span>
          </div>
        )}

        {/* Editorial darkened edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C10] via-[#0C0C10]/20 to-black/30"
        />

        {/* Crisp top-left icon badge */}
        <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#FAFAFA] backdrop-blur-md">
          <ZoneIcon className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
          <span className="tabular-nums">{facility.index}</span>
        </div>

        {hasMultiplePhotos && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${facility.title} photo`}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#FAFAFA] backdrop-blur-md transition-all hover:border-[#E11D48] hover:bg-black active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${facility.title} photo`}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#FAFAFA] backdrop-blur-md transition-all hover:border-[#E11D48] hover:bg-black active:scale-95"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="tabular-nums pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/10 bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7] backdrop-blur-md">
              {activeIndex + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {/* Interactive Thumbnail Strip */}
      {hasMultiplePhotos && (
        <div
          className={`grid gap-2 border-y border-white/[0.07] bg-[#08080B]/90 px-4 py-2.5 ${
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
                className={`relative aspect-[16/10] cursor-pointer overflow-hidden rounded-md border transition-all ${
                  isActive
                    ? 'border-[#E11D48] opacity-100 shadow-[0_0_12px_rgba(225,29,72,0.35)]'
                    : 'border-white/10 opacity-55 hover:opacity-100'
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

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="text-xs text-[#A1A1AA]">
            <span className="tabular-nums font-semibold text-[#E11D48]">
              {facility.index}.
            </span>{' '}
            <span>Training Zone</span>
            {hasMultiplePhotos && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span className="tabular-nums text-[#D4D4D8]">
                  {photos.length} Real Gym Photos
                </span>
              </>
            )}
          </p>

          <h3 className="font-display heading-metallic mt-2 text-3xl tracking-wide sm:text-4xl">
            {facility.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
            {facility.description}
          </p>
        </div>
      </div>
    </article>
  );
}

/**
 * Asymmetric Bento Grid showcasing confirmed gym facilities (Weights & Strength
 * marquee tile paired with Cardio Zone + Club Floor Standards card).
 */
export function FacilitiesSection() {
  const confirmedFacilities = gymConfig.facilities.filter((f) => !f.isPlaceholder);
  const primaryFacility = confirmedFacilities[0];
  const secondaryFacility = confirmedFacilities[1];

  return (
    <section
      id="facilities"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050507] py-16 sm:py-24"
    >
      {/* Soft ambient crimson blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.12)_0%,transparent_70%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow-label">Facilities &amp; Training Floor</p>
          <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
            Built for Consistent Strength &amp; Cardio Training
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Focused training floor equipped with heavy-duty strength machines, free weights, and cardio gear in RajaBazar, Surajgarha.
          </p>
        </div>

        {/* Asymmetric Luxury Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {primaryFacility && (
            <div className="lg:col-span-7">
              <FacilityBentoCard facility={primaryFacility} marquee />
            </div>
          )}

          <div className="flex flex-col gap-6 lg:col-span-5">
            {secondaryFacility && (
              <div className="flex-1">
                <FacilityBentoCard facility={secondaryFacility} />
              </div>
            )}

            {/* Editorial Club Floor Highlights Bento Tile */}
            <div className="lux-card lux-card-hover rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow-label">Floor Standards</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#E11D48]/10 text-[#E11D48]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-4">
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">
                    Equipment Line
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#FAFAFA]">
                    SS FIT Strength &amp; Cardio
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">
                    Floor Coaching
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#FAFAFA]">
                    Guided by Coach Vicky
                  </p>
                </div>
              </div>

              <p className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3.5 text-xs text-[#A1A1AA]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" aria-hidden="true" />
                <span>Near Cinema Hall, Salempur Road, RajaBazar, Surajgarha</span>
              </p>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
