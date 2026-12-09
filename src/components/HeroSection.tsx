import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl, formatInr } from '../utils/enquiry';

interface HeroSectionProps {
  onBookTrialClick: () => void;
}

/**
 * Magazine-cover dark luxury Hero featuring a centered glowing emblem surrounded
 * by a slow rotating & pulsing crimson halo ring, metallic white-to-silver Bebas Neue
 * headline, glassmorphic stat pills, and a crimson shimmer primary CTA.
 */
export function HeroSection({ onBookTrialClick }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(gymConfig.contact.whatsappDefaultMessage);
  const lowestMonthlyPlan = gymConfig.pricing.plans[0];

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden border-b border-white/[0.07] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      {/* Ambient Obsidian & Crimson Depth Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="hero-halo-breathe absolute left-1/2 top-16 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.32)_0%,rgba(225,29,72,0.08)_48%,transparent_72%)] blur-3xl sm:h-[480px] sm:w-[480px]" />
        <div className="absolute -left-24 bottom-0 h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-[300px] w-[300px] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.14)_0%,transparent_70%)] blur-3xl" />
      </div>

      {/* Magazine-Cover Centered Editorial Layout */}
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 text-center sm:px-6">
        {/* Centered Glowing Emblem with Slow Rotating/Pulsing Crimson Halo Ring */}
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56">
          {/* Outer slow-rotating conic crimson ring */}
          <div
            aria-hidden="true"
            className="hero-halo-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(225,29,72,0.85)_0deg,rgba(225,29,72,0.08)_85deg,rgba(255,255,255,0.22)_180deg,rgba(225,29,72,0.08)_270deg,rgba(225,29,72,0.85)_360deg)] p-[1.5px] opacity-85"
          >
            <div className="h-full w-full rounded-full bg-[#050507]" />
          </div>

          {/* Pulsing inner soft halo glow */}
          <div
            aria-hidden="true"
            className="hero-halo-breathe absolute inset-2 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.28)_0%,rgba(225,29,72,0.04)_62%,transparent_78%)] blur-md"
          />

          {/* Emblem Glass Medallion */}
          <div className="relative flex h-[86%] w-[86%] items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#0A0A0E] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_48px_rgba(225,29,72,0.26)]">
            {!heroImgFailed ? (
              <img
                src={gymConfig.identity.heroImageUrl}
                alt={gymConfig.identity.heroImageAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full select-none object-contain p-2.5 drop-shadow-[0_6px_18px_rgba(0,0,0,0.8)]"
              />
            ) : (
              <span className="font-display heading-metallic text-3xl tracking-widest">
                TMG
              </span>
            )}
          </div>
        </div>

        {/* Wide-tracked Crimson Location Eyebrow */}
        <p className="eyebrow-label mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" aria-hidden="true" />
          <span>{gymConfig.identity.shortLocation}</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="tabular-nums text-[#E4E4E7]">
            PIN {gymConfig.identity.postalCode}
          </span>
        </p>

        {/* Oversized Tight-Tracking Metallic Gradient Display Headline */}
        <h1 className="font-display heading-metallic mt-4 text-[clamp(3.6rem,11vw,6.8rem)] leading-[0.9] tracking-[0.02em] drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]">
          {gymConfig.identity.name}
        </h1>

        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base md:text-lg">
          {gymConfig.identity.heroDescription}
        </p>

        {/* Clean Glassmorphic Stat Pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#0C0C10]/80 px-4 py-2 text-xs font-medium text-[#E4E4E7] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
            <span className="tabular-nums">{gymConfig.timings[0].shortHours}</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#0C0C10]/80 px-4 py-2 text-xs font-medium text-[#E4E4E7] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
            <span className="tabular-nums">{gymConfig.timings[1].shortHours}</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#E11D48]/35 bg-[#E11D48]/10 px-4 py-2 text-xs font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md">
            <span className="tabular-nums">
              {formatInr(lowestMonthlyPlan.priceInr)}/mo
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="tabular-nums text-[#FDA4AF]">
              +{formatInr(gymConfig.pricing.admissionFeeInr)} admission
            </span>
          </div>
        </div>

        {/* Primary Shimmer CTA + Luxury Glass Secondary Actions */}
        <div className="mt-9 flex w-full max-w-2xl flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBookTrialClick}
            className="btn-crimson-shimmer inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide text-white sm:w-auto"
          >
            <span>Book Free Trial</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/[0.09] bg-[#0C0C10]/80 px-5 py-3 text-xs font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-all duration-200 hover:border-[#E11D48]/50 hover:bg-[#121218] hover:shadow-[0_0_24px_rgba(225,29,72,0.2)] active:scale-[0.985] sm:flex-none sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
            <span>WhatsApp {gymConfig.contact.phoneDisplay}</span>
          </a>

          <a
            href={gymConfig.contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/[0.09] bg-[#0C0C10]/80 px-5 py-3 text-xs font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-all duration-200 hover:border-[#E11D48]/50 hover:bg-[#121218] hover:shadow-[0_0_24px_rgba(225,29,72,0.2)] active:scale-[0.985] sm:flex-none sm:text-sm"
          >
            <Instagram className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
            <span>Follow on Instagram</span>
          </a>

          <a
            href={gymConfig.contact.phoneHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] sm:text-sm"
          >
            <Phone className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
            <span>Call Gym</span>
          </a>
        </div>
      </div>
    </section>
  );
}
