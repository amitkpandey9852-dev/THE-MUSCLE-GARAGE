import { useState } from 'react';
import { ArrowRight, Instagram, MessageCircle, Phone } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl, formatInr } from '../utils/enquiry';

interface HeroSectionProps {
  onBookTrialClick: () => void;
}

/**
 * Full-bleed dark athletic hero featuring the centered large gym emblem logo
 * with a balanced dark gradient scrim, primary Book Free Trial CTA, WhatsApp,
 * Instagram, Call actions, and a factual 4-column essentials strip.
 */
export function HeroSection({ onBookTrialClick }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(gymConfig.contact.whatsappDefaultMessage);
  const lowestMonthlyPlan = gymConfig.pricing.plans[0];

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden border-b border-[#27272E] bg-[#0A0A0B]"
    >
      {/* Centered Large Logo Background with balanced dark gradient overlay */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center overflow-hidden">
        {!heroImgFailed ? (
          <img
            src={gymConfig.identity.heroImageUrl}
            alt={gymConfig.identity.heroImageAlt}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-[88%] max-h-[560px] w-auto max-w-[92%] select-none object-contain object-center opacity-45 sm:h-[94%] sm:max-h-[640px] sm:opacity-50"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-[radial-gradient(ellipse_at_center,_rgba(225,29,72,0.16),_transparent_55%),linear-gradient(180deg,#141417_0%,#0A0A0B_100%)]"
          />
        )}
        {/* Balanced dark scrims keeping headline & primary CTA razor-sharp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(10,10,11,0.35)_0%,_rgba(10,10,11,0.82)_65%,_#0A0A0B_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/95 via-[#0A0A0B]/70 to-[#0A0A0B]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-[#0A0A0B]/75"
        />
      </div>

      {/* Main Hero Content */}
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <div className="max-w-2xl">
          {/* Clean unboxed metadata kicker */}
          <p className="text-xs font-medium tracking-wider text-[#A1A1AA] sm:text-sm">
            <span>{gymConfig.identity.shortLocation}</span>
            <span aria-hidden="true" className="mx-2 text-[#52525B]">
              ·
            </span>
            <span className="tabular-nums">PIN {gymConfig.identity.postalCode}</span>
          </p>

          <h1 className="font-display mt-4 text-[clamp(2.75rem,7vw,4.75rem)] font-bold leading-[0.98] tracking-tight text-[#FAFAFA] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            {gymConfig.identity.name}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E4E4E7] sm:text-lg">
            {gymConfig.identity.heroDescription}
          </p>

          {/* Primary + Secondary Action Row */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBookTrialClick}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#E11D48] px-7 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE123C] sm:w-auto"
            >
              <span>Book Free Trial</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#141417]/90 px-5 py-3 text-sm font-semibold text-[#FAFAFA] transition-colors duration-150 hover:border-[#71717A] hover:bg-[#1B1B20] sm:flex-none"
            >
              <MessageCircle className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
              <span>WhatsApp {gymConfig.contact.phoneDisplay}</span>
            </a>

            <a
              href={gymConfig.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#141417]/90 px-5 py-3 text-sm font-semibold text-[#FAFAFA] transition-colors duration-150 hover:border-[#E11D48] hover:bg-[#1B1B20] sm:flex-none"
            >
              <Instagram className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
              <span>Follow on Instagram</span>
            </a>

            <a
              href={gymConfig.contact.phoneHref}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap px-3 py-2 text-sm font-medium text-[#D4D4D8] transition-colors hover:text-[#FAFAFA]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Gym</span>
            </a>
          </div>
        </div>

        {/* Full-Width Factual Essentials Strip */}
        <dl className="mt-12 grid grid-cols-2 gap-4 border-t border-[#27272E] pt-8 sm:mt-16 lg:grid-cols-4 lg:gap-8">
          <div>
            <dt className="text-xs font-medium text-[#A1A1AA]">Morning Hours</dt>
            <dd className="tabular-nums mt-1.5 text-base font-semibold text-[#FAFAFA] sm:text-lg">
              {gymConfig.timings[0].hours}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#A1A1AA]">Evening Hours</dt>
            <dd className="tabular-nums mt-1.5 text-base font-semibold text-[#FAFAFA] sm:text-lg">
              {gymConfig.timings[1].hours}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#A1A1AA]">Membership Starts At</dt>
            <dd className="tabular-nums mt-1.5 text-base font-semibold text-[#FAFAFA] sm:text-lg">
              {formatInr(lowestMonthlyPlan.priceInr)} / month
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#A1A1AA]">Admission Fee</dt>
            <dd className="tabular-nums mt-1.5 text-base font-semibold text-[#FAFAFA] sm:text-lg">
              {formatInr(gymConfig.pricing.admissionFeeInr)} one-time
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
