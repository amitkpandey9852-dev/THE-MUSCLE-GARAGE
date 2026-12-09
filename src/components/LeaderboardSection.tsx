import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Crown,
  Dumbbell,
  Medal,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';
import {
  LIFT_EXERCISES,
  type LeaderboardEntry,
  type LiftExercise,
} from '../utils/gymStore';
import { HolographicTiltCard } from './MotionPrimitives';
import { RevealOnScroll } from './RevealOnScroll';

type LeaderboardFilter = 'All Lifts' | LiftExercise;

interface LeaderboardSectionProps {
  entries: LeaderboardEntry[];
  activeMonthLabel: string;
  onBookTrialClick: () => void;
}

const FILTER_TABS: LeaderboardFilter[] = ['All Lifts', ...LIFT_EXERCISES];

function getPodiumTheme(rank: 1 | 2 | 3) {
  if (rank === 1) {
    return {
      rankTag: 'Champion · #1 Gold',
      borderGradient:
        'bg-gradient-to-br from-amber-300 via-amber-500/70 to-amber-900/30',
      innerBg:
        'bg-gradient-to-b from-[#17130A] via-[#0F0D0B] to-[#09090C]',
      glowShadow:
        'shadow-[0_20px_54px_rgba(251,191,36,0.18)] hover:shadow-[0_24px_64px_rgba(251,191,36,0.28)]',
      badgeBg:
        'border-amber-300/45 bg-amber-400/15 text-amber-200',
      weightGradient:
        'bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent',
      ambientSpot:
        'bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.18)_0%,transparent_70%)]',
      orderClass: 'md:order-2 md:-translate-y-3 md:scale-[1.02]',
      Icon: Crown,
    };
  }
  if (rank === 2) {
    return {
      rankTag: 'Runner-Up · #2 Silver',
      borderGradient:
        'bg-gradient-to-br from-zinc-200/80 via-zinc-400/40 to-white/[0.06]',
      innerBg:
        'bg-gradient-to-b from-[#131418] via-[#0D0D11] to-[#09090C]',
      glowShadow:
        'shadow-[0_14px_40px_rgba(212,212,216,0.08)] hover:shadow-[0_18px_48px_rgba(225,29,72,0.18)]',
      badgeBg:
        'border-zinc-300/35 bg-zinc-200/10 text-zinc-200',
      weightGradient:
        'bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent',
      ambientSpot:
        'bg-[radial-gradient(circle_at_center,rgba(228,228,231,0.12)_0%,transparent_70%)]',
      orderClass: 'md:order-1',
      Icon: Medal,
    };
  }
  return {
    rankTag: 'Podium · #3 Bronze',
    borderGradient:
      'bg-gradient-to-br from-orange-300/80 via-orange-600/45 to-white/[0.06]',
    innerBg:
      'bg-gradient-to-b from-[#16100C] via-[#0E0C0C] to-[#09090C]',
    glowShadow:
      'shadow-[0_14px_40px_rgba(251,146,60,0.10)] hover:shadow-[0_18px_48px_rgba(225,29,72,0.18)]',
    badgeBg:
      'border-orange-400/40 bg-orange-500/15 text-orange-200',
    weightGradient:
      'bg-gradient-to-b from-orange-100 via-orange-300 to-orange-500 bg-clip-text text-transparent',
    ambientSpot:
      'bg-[radial-gradient(circle_at_center,rgba(251,146,60,0.14)_0%,transparent_70%)]',
    orderClass: 'md:order-3',
    Icon: Award,
  };
}

/**
 * Championship-grade "Monthly Strength Leaderboard" section placed right after
 * the Gym Gallery, featuring metallic Gold/Silver/Bronze Top-3 podium cards
 * with Crown/Medal/Award icons, ranked #4–#10 board, and verification CTAs.
 */
export function LeaderboardSection({
  entries,
  activeMonthLabel,
  onBookTrialClick,
}: LeaderboardSectionProps) {
  const [activeFilter, setActiveFilter] = useState<LeaderboardFilter>('All Lifts');

  const activeEntries = useMemo(
    () => entries.filter((entry) => !entry.archived),
    [entries]
  );

  const displayMonth = useMemo(() => {
    const firstMonth = activeEntries[0]?.monthLabel?.trim();
    return firstMonth || activeMonthLabel;
  }, [activeEntries, activeMonthLabel]);

  const rankedEntries = useMemo(() => {
    const filtered =
      activeFilter === 'All Lifts'
        ? activeEntries
        : activeEntries.filter((e) => e.exercise === activeFilter);

    return [...filtered]
      .sort((a, b) => {
        if (b.weightKg !== a.weightKg) return b.weightKg - a.weightKg;
        return a.createdAt.localeCompare(b.createdAt);
      })
      .slice(0, 10);
  }, [activeEntries, activeFilter]);

  const topThree = rankedEntries.slice(0, 3);
  const runnersUp = rankedEntries.slice(3, 10);

  const verifyWhatsAppUrl = buildWhatsAppUrl(
    `Hi Coach Vicky (${gymConfig.identity.name}), I would like to get my lift verified for the ${displayMonth} Strength Leaderboard!`
  );

  return (
    <section
      id="leaderboard"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#08080B] py-16 sm:py-24"
    >
      {/* Ambient championship spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 h-[400px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.08)_0%,rgba(225,29,72,0.10)_42%,transparent_72%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header & Count Row */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow-label">Monthly Strength Championship</p>
            <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
              {displayMonth} Strength Leaderboard – Top Lifts at RajaBazar, Surajgarha
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Official verified personal records across Bench Press, Squat, Deadlift, and Overhead Press. Updated live by gym management.
            </p>
          </div>

          <p className="tabular-nums text-xs font-medium text-[#A1A1AA]">
            {rankedEntries.length}{' '}
            {rankedEntries.length === 1 ? 'Verified Lift' : 'Verified Lifts'}
            {activeFilter !== 'All Lifts' ? ` · ${activeFilter}` : ''}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter strength leaderboard by exercise"
          className="mt-8 flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab)}
                className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.98] sm:text-sm ${
                  isActive
                    ? 'border-[#E11D48] bg-[#E11D48] text-white shadow-[0_0_24px_rgba(225,29,72,0.4)]'
                    : 'border-white/[0.08] bg-[#0C0C10]/80 text-[#A1A1AA] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md hover:border-[#E11D48]/45 hover:text-[#FAFAFA]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Leaderboard Content */}
        {rankedEntries.length === 0 ? (
          <div className="lux-card mt-8 flex flex-col items-start rounded-2xl p-8 sm:p-10">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#E11D48]/12 text-[#E11D48]">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display heading-metallic mt-4 text-3xl tracking-wide">
              {activeFilter === 'All Lifts'
                ? `${displayMonth} Board Is Open for First Records`
                : `No Verified ${activeFilter} Lifts Yet This Month`}
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#A1A1AA]">
              Be the first lifter to claim the #1 Gold crown for {displayMonth}. Hit your heaviest clean lift on the floor and ask Coach Vicky to verify it.
            </p>
          </div>
        ) : (
          <>
            {/* Championship Top 3 Metallic Gold / Silver / Bronze Podium */}
            <div
              className={`mt-12 grid grid-cols-1 gap-6 ${
                topThree.length === 1
                  ? 'max-w-md'
                  : topThree.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-3 md:items-stretch'
              }`}
            >
              {topThree.map((entry, idx) => {
                const rank = (idx + 1) as 1 | 2 | 3;
                const theme = getPodiumTheme(rank);
                const RankIcon = theme.Icon;
                const podiumOrder =
                  topThree.length === 3 ? theme.orderClass : '';

                const glareTone =
                  rank === 1 ? 'gold' : rank === 2 ? 'silver' : 'bronze';

                return (
                  <HolographicTiltCard
                    key={entry.id}
                    glareTone={glareTone}
                    maxTilt={7.5}
                    className={`flex ${podiumOrder}`}
                  >
                    <div
                      className={`flex w-full rounded-2xl p-[1.5px] transition-shadow duration-300 ${theme.borderGradient} ${theme.glowShadow}`}
                    >
                      <article
                        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-[15px] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl sm:p-7 ${theme.innerBg}`}
                      >
                        {/* Corner metallic glow */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-2xl ${theme.ambientSpot}`}
                        />

                        <div className="relative">
                          {/* Rank Crown/Medal Badge + Exercise */}
                          <div className="flex items-center justify-between gap-3">
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.14em] uppercase ${theme.badgeBg}`}
                            >
                              <RankIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{theme.rankTag}</span>
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              {entry.exercise}
                            </span>
                          </div>

                          {/* Lifter Name */}
                          <h3 className="font-display heading-metallic mt-5 text-4xl tracking-wide sm:text-[2.6rem]">
                            {entry.memberName}
                          </h3>

                          {/* Metallic Max Weight + Reps */}
                          <div className="mt-4 flex items-baseline gap-2.5 border-y border-white/[0.08] py-4">
                            <span
                              className={`font-display tabular-nums text-6xl tracking-wide ${theme.weightGradient}`}
                            >
                              {entry.weightKg} kg
                            </span>
                            <span className="tabular-nums text-xs font-semibold tracking-wide text-[#D4D4D8]">
                              · {entry.reps}
                            </span>
                          </div>
                        </div>

                        {/* Coach Verification Footer */}
                        <div className="relative mt-5 flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                            <ShieldCheck
                              className="h-4 w-4 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>Verified by {entry.verifiedBy}</span>
                          </span>
                          <span className="text-[11px] text-[#71717A]">
                            {entry.monthLabel}
                          </span>
                        </div>
                      </article>
                    </div>
                  </HolographicTiltCard>
                );
              })}
            </div>

            {/* Championship Ranked Table for #4 – #10 */}
            {runnersUp.length > 0 && (
              <div className="lux-card lux-card-hover mt-9 overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-5 py-4">
                  <h3 className="font-display heading-metallic text-2xl tracking-wide">
                    Top Challengers (#4 – #{3 + runnersUp.length})
                  </h3>
                  <span className="tabular-nums text-xs font-medium text-[#A1A1AA]">
                    {displayMonth}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
                        <th className="px-5 py-3.5">Rank</th>
                        <th className="px-4 py-3.5">Member</th>
                        <th className="px-4 py-3.5">Exercise</th>
                        <th className="px-4 py-3.5 text-right">Max Weight</th>
                        <th className="px-4 py-3.5">Reps</th>
                        <th className="px-5 py-3.5 text-right">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {runnersUp.map((entry, idx) => {
                        const rankNumber = idx + 4;
                        return (
                          <tr
                            key={entry.id}
                            className="transition-colors hover:bg-white/[0.03]"
                          >
                            <td className="tabular-nums px-5 py-3.5 font-display text-2xl text-[#A1A1AA]">
                              #{rankNumber}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-[#FAFAFA]">
                              {entry.memberName}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#D4D4D8]">
                              {entry.exercise}
                            </td>
                            <td className="tabular-nums px-4 py-3.5 text-right font-display text-2xl tracking-wide text-[#FAFAFA]">
                              {entry.weightKg} kg
                            </td>
                            <td className="tabular-nums px-4 py-3.5 text-xs text-[#A1A1AA]">
                              {entry.reps}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="inline-flex items-center justify-end gap-1.5 text-xs text-emerald-300">
                                <ShieldCheck
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                                  aria-hidden="true"
                                />
                                <span>Verified by {entry.verifiedBy}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Subtle Editorial CTA Bar */}
        <div className="lux-card mt-8 flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[#FAFAFA]">
              Want your name on the board?
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#A1A1AA]">
              Book a Free Trial or ask Coach Vicky on the floor to verify your personal record lift.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBookTrialClick}
              className="btn-crimson-shimmer inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              <span>Book Free Trial</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <a
              href={verifyWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-5 py-2 text-xs font-semibold text-[#FAFAFA] transition-all duration-200 hover:border-[#E11D48]/55 hover:bg-white/[0.08] active:scale-[0.985]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
              <span>Ask Coach Vicky to Verify</span>
            </a>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
