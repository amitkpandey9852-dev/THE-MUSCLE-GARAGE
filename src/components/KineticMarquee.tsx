const MARQUEE_ITEMS = [
  'STRENGTH & HYPERTROPHY',
  'HEAVY FREE WEIGHTS',
  'CARDIO CONDITIONING',
  'COACH VICKY',
  'NO EXCUSES',
  'RAJABAZAR SURAJGARHA',
];

function MarqueeChunk({ copyKey }: { copyKey: string }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={copyKey !== 'primary'}>
      {MARQUEE_ITEMS.map((item) => (
        <span
          key={`${copyKey}-${item}`}
          className="inline-flex items-center whitespace-nowrap"
        >
          <span className="font-display text-xl tracking-[0.14em] text-[#E4E4E7] sm:text-2xl">
            {item}
          </span>
          <span
            aria-hidden="true"
            className="mx-5 text-xs text-[#E11D48] drop-shadow-[0_0_10px_rgba(225,29,72,0.85)] sm:mx-7 sm:text-sm"
          >
            ◆
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Infinite-scrolling GPU-composited kinetic ticker bar placed directly below the Hero.
 * Pauses cleanly on hover and disables motion under prefers-reduced-motion.
 */
export function KineticMarquee() {
  return (
    <div
      aria-label="The Muscle Garage training pillars"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#08080B]/95 py-3.5 sm:py-4"
    >
      {/* Subtle left/right obsidian edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#08080B] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#08080B] to-transparent sm:w-28"
      />

      <div className="kinetic-marquee-track select-none">
        <MarqueeChunk copyKey="primary" />
        <MarqueeChunk copyKey="clone-1" />
        <MarqueeChunk copyKey="clone-2" />
        <MarqueeChunk copyKey="clone-3" />
      </div>
    </div>
  );
}
