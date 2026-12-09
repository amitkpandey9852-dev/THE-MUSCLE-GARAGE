import { useState } from 'react';
import { CalendarDays, Clock, Moon, Sun } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import { RevealOnScroll } from './RevealOnScroll';

type SessionFilter = 'all' | 'morning' | 'evening';

/**
 * Asymmetric Bento Grid displaying Morning (5 AM – 11 AM) and Evening
 * (4 PM – 10 PM) training windows paired with an Operating Days & Walk-In card.
 */
export function ScheduleSection() {
  const [activeFilter, setActiveFilter] = useState<SessionFilter>('all');

  const visibleSlots = gymConfig.schedule.filter((slot) =>
    activeFilter === 'all' ? true : slot.session === activeFilter
  );

  const filterButtons: Array<{ id: SessionFilter; label: string }> = [
    { id: 'all', label: 'All Hours' },
    { id: 'morning', label: 'Morning (5 AM – 11 AM)' },
    { id: 'evening', label: 'Evening (4 PM – 10 PM)' },
  ];

  return (
    <section
      id="schedule"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050507] py-16 sm:py-24"
    >
      {/* Subtle ambient light blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.11)_0%,transparent_70%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow-label">Gym Timings &amp; Schedule</p>
            <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
              Morning &amp; Evening Training Windows
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Train early before work or school, or finish your day in the evening slot. Both windows are open to all members and free trial visitors.
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter gym schedule by session"
            className="inline-flex w-full flex-wrap gap-1 rounded-full border border-white/[0.08] bg-[#0C0C10]/85 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:w-auto"
          >
            {filterButtons.map((btn) => {
              const isActive = activeFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(btn.id)}
                  className={`min-h-[38px] flex-1 cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 sm:flex-initial ${
                    isActive
                      ? 'bg-[#E11D48] text-white shadow-[0_0_20px_rgba(225,29,72,0.4)]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Grid: Session Cards + Club Operating Rhythm */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div
            className={`grid grid-cols-1 gap-5 lg:col-span-8 ${
              visibleSlots.length > 1 ? 'sm:grid-cols-2' : ''
            }`}
          >
            {visibleSlots.map((slot) => {
              const SessionIcon = slot.session === 'morning' ? Sun : Moon;
              return (
                <article
                  key={slot.id}
                  className="lux-card lux-card-hover flex flex-col justify-between rounded-2xl p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#E11D48]/12 text-[#E11D48]">
                        <SessionIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                        {slot.session === 'morning' ? 'AM Session' : 'PM Session'}
                      </span>
                    </div>

                    <p className="font-display tabular-nums heading-metallic mt-5 text-3xl tracking-wide sm:text-4xl">
                      {slot.timeRange}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-[#FAFAFA]">
                      {slot.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {slot.details}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-white/[0.07] pt-4 text-xs text-[#A1A1AA]">
                    <Clock className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                    <span>Weights, Machines &amp; Cardio Included</span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Bento Tile: Weekly Access Summary */}
          <aside className="lux-card lux-card-hover flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#FAFAFA]">
                  <CalendarDays className="h-5 w-5 text-[#E11D48]" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E11D48]">
                  Weekly Hours
                </span>
              </div>

              <h3 className="font-display heading-metallic mt-5 text-3xl tracking-wide">
                6 Days a Week
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                {gymConfig.contact.daysOpenNote}
              </p>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-4 text-xs text-[#A1A1AA]">
              <div className="flex items-center justify-between">
                <span>Monday – Saturday</span>
                <span className="font-semibold text-emerald-400">Open</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Sunday</span>
                <span className="font-semibold text-[#71717A]">Rest Day (Closed)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Free Trial Walk-Ins</span>
                <span className="font-semibold text-[#FAFAFA]">Both Sessions</span>
              </div>
            </div>
          </aside>
        </div>
      </RevealOnScroll>
    </section>
  );
}
