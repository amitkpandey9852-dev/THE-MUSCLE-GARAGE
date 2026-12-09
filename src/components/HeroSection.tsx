import { useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { motion } from 'motion/react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl, formatInr } from '../utils/enquiry';

interface HeroSectionProps {
  onBookTrialClick: () => void;
}

interface EmberSpec {
  id: number;
  left: string;
  bottom: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  bright?: boolean;
}

// Deterministic floating crimson ember/dust particles (GPU transform + opacity only)
const HERO_EMBERS: EmberSpec[] = [
  { id: 1, left: '8%', bottom: '12%', size: 3, duration: '9.5s', delay: '-1.2s', drift: '18px' },
  { id: 2, left: '15%', bottom: '28%', size: 2, duration: '11s', delay: '-4.8s', drift: '-14px' },
  { id: 3, left: '22%', bottom: '8%', size: 4, duration: '8.4s', delay: '-2.1s', drift: '22px', bright: true },
  { id: 4, left: '29%', bottom: '20%', size: 2.5, duration: '10.2s', delay: '-6.3s', drift: '-10px' },
  { id: 5, left: '36%', bottom: '10%', size: 3, duration: '9.0s', delay: '-0.7s', drift: '12px' },
  { id: 6, left: '43%', bottom: '24%', size: 2, duration: '12s', delay: '-5.5s', drift: '-16px' },
  { id: 7, left: '49%', bottom: '6%', size: 3.5, duration: '8.8s', delay: '-3.4s', drift: '14px', bright: true },
  { id: 8, left: '55%', bottom: '18%', size: 2, duration: '10.6s', delay: '-7.2s', drift: '-12px' },
  { id: 9, left: '62%', bottom: '9%', size: 3, duration: '9.2s', delay: '-1.9s', drift: '20px' },
  { id: 10, left: '69%', bottom: '26%', size: 2.5, duration: '11.4s', delay: '-4.1s', drift: '-18px' },
  { id: 11, left: '76%', bottom: '11%', size: 4, duration: '8.6s', delay: '-2.8s', drift: '16px', bright: true },
  { id: 12, left: '84%', bottom: '22%', size: 2, duration: '10.8s', delay: '-6.7s', drift: '-14px' },
  { id: 13, left: '91%', bottom: '14%', size: 3, duration: '9.4s', delay: '-0.9s', drift: '-20px' },
  { id: 14, left: '19%', bottom: '44%', size: 2, duration: '12.2s', delay: '-8.1s', drift: '12px' },
  { id: 15, left: '81%', bottom: '42%', size: 2.5, duration: '11.5s', delay: '-3.9s', drift: '-16px' },
  { id: 16, left: '52%', bottom: '36%', size: 2, duration: '10.0s', delay: '-5.0s', drift: '10px', bright: true },
];

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Magazine-cover dark luxury Hero featuring a dark mesh gradient backdrop,
 * floating subtle crimson ember particles, a rotating conic-gradient laser ring
 * around the central emblem, staggered masked kinetic typography, and a shimmer CTA.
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
      {/* Dark Luxury Mesh Gradient Backdrop + Subtle Grid + Floating Crimson Embers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Multi-layered luxury obsidian & crimson mesh gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_18%,rgba(225,29,72,0.22),transparent_68%),radial-gradient(ellipse_48%_40%_at_16%_78%,rgba(190,18,60,0.14),transparent_65%),radial-gradient(ellipse_44%_36%_at_84%_28%,rgba(244,63,94,0.12),transparent_65%),radial-gradient(ellipse_55%_45%_at_50%_100%,rgba(24,24,32,0.75),transparent_72%)]" />

        {/* Subtle architectural hairline radial mesh vignette */}
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,rgba(255,255,255,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_25%,transparent_80%)]" />

        {/* Breathing central crimson halo aura */}
        <div className="hero-halo-breathe absolute left-1/2 top-14 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.34)_0%,rgba(225,29,72,0.08)_48%,transparent_72%)] blur-3xl sm:h-[480px] sm:w-[480px]" />

        {/* Floating Subtle Crimson Ember / Dust Particles */}
        {HERO_EMBERS.map((ember) => (
          <span
            key={ember.id}
            style={
              {
                left: ember.left,
                bottom: ember.bottom,
                width: `${ember.size}px`,
                height: `${ember.size}px`,
                '--ember-duration': ember.duration,
                '--ember-delay': ember.delay,
                '--ember-drift': ember.drift,
              } as CSSProperties
            }
            className={`hero-ember absolute rounded-full ${
              ember.bright
                ? 'bg-[#FB7185] shadow-[0_0_12px_rgba(225,29,72,0.95)]'
                : 'bg-[#E11D48]/80 shadow-[0_0_8px_rgba(225,29,72,0.75)]'
            }`}
          />
        ))}
      </div>

      {/* Magazine-Cover Centered Editorial Layout */}
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 text-center sm:px-6">
        {/* Centered Glowing Emblem with Dual Rotating Conic-Gradient Laser Border Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="relative flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56"
        >
          {/* Outer subtle counter-rotating laser aura ring */}
          <div
            aria-hidden="true"
            className="hero-halo-spin-reverse absolute -inset-2 rounded-full bg-[conic-gradient(from_180deg,transparent_0deg,rgba(225,29,72,0.45)_60deg,transparent_120deg,rgba(255,255,255,0.16)_220deg,transparent_300deg)] opacity-75 blur-[6px]"
          />

          {/* Crisp primary rotating conic-gradient laser border ring */}
          <div
            aria-hidden="true"
            className="hero-halo-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(225,29,72,0.06)_0deg,rgba(225,29,72,0.95)_52deg,rgba(255,228,230,0.95)_64deg,rgba(225,29,72,0.12)_96deg,rgba(255,255,255,0.06)_180deg,rgba(225,29,72,0.8)_236deg,rgba(251,113,133,0.9)_246deg,rgba(225,29,72,0.06)_285deg,rgba(225,29,72,0.06)_360deg)] p-[2px]"
          >
            <div className="h-full w-full rounded-full bg-[#050507]" />
          </div>

          {/* Pulsing inner soft halo glow */}
          <div
            aria-hidden="true"
            className="hero-halo-breathe absolute inset-2.5 rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.32)_0%,rgba(225,29,72,0.05)_62%,transparent_78%)] blur-md"
          />

          {/* Emblem Glass Medallion */}
          <div className="relative flex h-[86%] w-[86%] items-center justify-center overflow-hidden rounded-full border border-white/12 bg-[#0A0A0E] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_52px_rgba(225,29,72,0.28)]">
            {!heroImgFailed ? (
              <img
                src={gymConfig.identity.heroImageUrl}
                alt={gymConfig.identity.heroImageAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full select-none object-contain p-2.5 drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
              />
            ) : (
              <span className="font-display heading-metallic text-3xl tracking-widest">
                TMG
              </span>
            )}
          </div>
        </motion.div>

        {/* Masked Kinetic Eyebrow */}
        <div className="mt-8 overflow-hidden">
          <motion.p
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EDITORIAL_EASE }}
            className="eyebrow-label flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" aria-hidden="true" />
            <span>{gymConfig.identity.shortLocation}</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="tabular-nums text-[#E4E4E7]">
              PIN {gymConfig.identity.postalCode}
            </span>
          </motion.p>
        </div>

        {/* Masked Oversized Metallic Gradient Display Headline */}
        <div className="mt-4 overflow-hidden pb-1">
          <motion.h1
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.72, delay: 0.18, ease: EDITORIAL_EASE }}
            className="font-display heading-metallic text-[clamp(3.6rem,11vw,6.8rem)] leading-[0.9] tracking-[0.02em] drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]"
          >
            {gymConfig.identity.name}
          </motion.h1>
        </div>

        <motion.p
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.28, ease: EDITORIAL_EASE }}
          className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base md:text-lg"
        >
          {gymConfig.identity.heroDescription}
        </motion.p>

        {/* Clean Glassmorphic Stat Pills */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.36, ease: EDITORIAL_EASE }}
          className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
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
        </motion.div>

        {/* Primary Shimmer CTA + Luxury Glass Secondary Actions */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.44, ease: EDITORIAL_EASE }}
          className="mt-9 flex w-full max-w-2xl flex-wrap items-center justify-center gap-3"
        >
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
        </motion.div>
      </div>
    </section>
  );
}
