import { useState } from 'react';
import { Clock } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';

type SessionFilter = 'all' | 'morning' | 'evening';

/**
 * Displays confirmed Morning (5 AM – 11 AM) and Evening (4 PM – 10 PM)
 * operating hours alongside clearly marked placeholder slots for any coached
 * group batches added later.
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
      className="border-b border-[#27272E] bg-[#0A0A0B] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
              Gym Timings &amp; Class Schedule
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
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
            className="inline-flex w-full flex-wrap gap-1 rounded-lg border border-[#27272E] bg-[#141417] p-1 sm:w-auto"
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
                  className={`min-h-[40px] flex-1 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-150 sm:flex-initial ${
                    isActive
                      ? 'bg-[#E11D48] text-white'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule List */}
        <div className="mt-10 divide-y divide-[#27272E] overflow-hidden rounded-lg border border-[#27272E] bg-[#141417]">
          {visibleSlots.map((slot) => (
            <div
              key={slot.id}
              className={`grid grid-cols-1 gap-3 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:p-6 ${
                slot.isPlaceholder ? 'bg-[#111114]' : 'bg-[#141417]'
              }`}
            >
              <div className="sm:col-span-4">
                <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                  <Clock className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                  <span>{slot.session === 'morning' ? 'Morning' : 'Evening'}</span>
                  {slot.isPlaceholder && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#71717A]">Placeholder Slot</span>
                    </>
                  )}
                </div>
                <p
                  className={`tabular-nums mt-1 text-lg font-semibold ${
                    slot.isPlaceholder ? 'text-[#A1A1AA]' : 'text-[#FAFAFA]'
                  }`}
                >
                  {slot.timeRange}
                </p>
              </div>

              <div className="sm:col-span-8">
                <h3
                  className={`text-base font-semibold ${
                    slot.isPlaceholder ? 'text-[#D4D4D8]' : 'text-[#FAFAFA]'
                  }`}
                >
                  {slot.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#A1A1AA]">
                  {slot.details}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs font-medium text-[#A1A1AA]">
          {gymConfig.contact.daysOpenNote}
        </p>
      </div>
    </section>
  );
}
