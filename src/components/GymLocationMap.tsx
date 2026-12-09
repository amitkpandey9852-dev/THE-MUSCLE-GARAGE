import { ExternalLink, MapPin } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';

/**
 * Standard free Google Maps iframe embed pinned directly to The Muscle Garage Gym
 * coordinates (25.2483398, 86.2256767) — zero API key required.
 */
export function GymLocationMap() {
  return (
    <div className="lux-card lux-card-hover overflow-hidden rounded-2xl">
      <div className="relative h-[320px] w-full bg-[#0C0C10] sm:h-[360px]">
        <iframe
          title={`${gymConfig.contact.placeName} Location Map`}
          src={gymConfig.contact.googleMapsEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] bg-[#0C0C10]/90 px-4 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:px-5">
        <div className="flex min-w-0 items-start gap-2.5">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#FAFAFA] sm:text-sm">
              {gymConfig.contact.placeName}
            </p>
            <p className="truncate text-[11px] text-[#A1A1AA]">
              {gymConfig.identity.fullAddress}
            </p>
          </div>
        </div>

        <a
          href={gymConfig.contact.googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#FAFAFA] transition-all hover:border-[#E11D48]/60 hover:bg-white/[0.1] active:scale-[0.985]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
