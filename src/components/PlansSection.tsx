import { Check, Crown, MessageCircle } from 'lucide-react';
import { gymConfig, type MembershipPlan } from '../config/gymConfig';
import { buildWhatsAppUrl, formatInr } from '../utils/enquiry';
import { HolographicTiltCard } from './MotionPrimitives';
import { RevealOnScroll } from './RevealOnScroll';

interface PlansSectionProps {
  onSelectPlanForTrial: (planLabel: string) => void;
}

/**
 * Luxury Metallic VIP Membership Passes listing exact Monthly, Quarterly,
 * and Yearly fees plus the one-time ₹100 admission fee. The Quarterly
 * (Most Popular) pass is elevated with an illuminated crimson-gold border.
 */
export function PlansSection({ onSelectPlanForTrial }: PlansSectionProps) {
  const handlePlanSelect = (plan: MembershipPlan) => {
    const label = `${plan.name} (${formatInr(plan.priceInr)} / ${plan.durationLabel})`;
    onSelectPlanForTrial(label);
  };

  return (
    <section
      id="plans"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#08080B] py-16 sm:py-24"
    >
      {/* Ambient crimson spotlight behind pricing cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(225,29,72,0.14)_0%,transparent_70%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow-label">Membership Passes</p>
            <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
              Clear, Straightforward Gym Fees
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Choose Monthly, Quarterly, or Yearly membership. Try the gym first with a free trial visit before deciding.
            </p>
          </div>

          <p className="tabular-nums text-sm font-medium text-[#D4D4D8]">
            Admission Fee:{' '}
            <span className="font-semibold text-[#FAFAFA]">
              {formatInr(gymConfig.pricing.admissionFeeInr)}
            </span>{' '}
            (one-time)
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:gap-7">
          {gymConfig.pricing.plans.map((plan, index) => {
            const passNumber = `0${index + 1}`;
            const whatsappInquiryUrl = buildWhatsAppUrl(
              `Hi ${gymConfig.identity.name}, I am interested in the ${plan.name} plan (${formatInr(plan.priceInr)} + ${formatInr(gymConfig.pricing.admissionFeeInr)} admission fee). Please share joining details.`
            );

            if (plan.featured) {
              return (
                <HolographicTiltCard
                  key={plan.id}
                  glareTone="gold"
                  maxTilt={7.5}
                  className="flex lg:-translate-y-3 lg:scale-[1.02]"
                >
                  <div className="relative flex w-full rounded-2xl bg-gradient-to-br from-[#E11D48] via-amber-400/75 to-[#E11D48]/35 p-[1.5px] shadow-[0_22px_60px_rgba(225,29,72,0.28),0_0_40px_rgba(251,191,36,0.12)] transition-shadow duration-300 hover:shadow-[0_26px_70px_rgba(225,29,72,0.38),0_0_50px_rgba(251,191,36,0.18)]">
                    {/* Illuminated Most Popular VIP Badge */}
                    <div className="absolute -top-3.5 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#E11D48] via-[#F43F5E] to-amber-500 px-4 py-1 text-[10px] font-bold tracking-[0.18em] text-white uppercase shadow-[0_6px_22px_rgba(225,29,72,0.55)]">
                      <Crown className="h-3 w-3" aria-hidden="true" />
                      <span>Most Popular</span>
                    </div>

                    <article className="relative flex w-full flex-col justify-between overflow-hidden rounded-[15px] bg-gradient-to-b from-[#151117] via-[#0E0C12] to-[#09090D] p-6 pt-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] sm:p-7 sm:pt-9">
                    {/* Subtle metallic diagonal sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.16)_0%,transparent_70%)] blur-2xl"
                    />

                    <div className="relative">
                      <div className="flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.2em]">
                        <span className="text-amber-300/90">
                          VIP Pass · {passNumber}
                        </span>
                        <span className="text-[#FDA4AF]">
                          {plan.durationLabel}
                        </span>
                      </div>

                      <h3 className="font-display heading-metallic mt-2 text-4xl tracking-wide sm:text-[2.6rem]">
                        {plan.name}
                      </h3>

                      <div className="mt-5 flex items-baseline gap-2 border-y border-white/10 py-5">
                        <span className="font-display tabular-nums bg-gradient-to-b from-white via-zinc-100 to-amber-200 bg-clip-text text-6xl tracking-wide text-transparent">
                          {formatInr(plan.priceInr)}
                        </span>
                        <span className="tabular-nums text-xs text-[#A1A1AA]">
                          + {formatInr(gymConfig.pricing.admissionFeeInr)} admission
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
                        {plan.summary}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {plan.includes.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-sm text-[#FAFAFA]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative mt-8 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => handlePlanSelect(plan)}
                        className="btn-crimson-shimmer flex min-h-[48px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold tracking-wide text-white"
                      >
                        Book Free Trial
                      </button>

                      <a
                        href={whatsappInquiryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[#D4D4D8] transition-colors hover:text-[#FAFAFA]"
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5 text-[#E11D48]"
                          aria-hidden="true"
                        />
                        <span>Ask about {plan.name} on WhatsApp</span>
                      </a>
                    </div>
                    </article>
                  </div>
                </HolographicTiltCard>
              );
            }

            return (
              <HolographicTiltCard
                key={plan.id}
                glareTone="crimson"
                maxTilt={6.5}
                className="flex"
              >
                <article className="lux-card lux-card-hover relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#111116]/90 to-[#0A0A0E]/90 p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717A]">
                    <span>Club Pass · {passNumber}</span>
                    <span className="text-[#A1A1AA]">{plan.durationLabel}</span>
                  </div>

                  <h3 className="font-display heading-metallic mt-2 text-4xl tracking-wide sm:text-[2.6rem]">
                    {plan.name}
                  </h3>

                  <div className="mt-5 flex items-baseline gap-2 border-y border-white/[0.07] py-5">
                    <span className="font-display tabular-nums heading-metallic text-5xl tracking-wide sm:text-6xl">
                      {formatInr(plan.priceInr)}
                    </span>
                    <span className="tabular-nums text-xs text-[#A1A1AA]">
                      + {formatInr(gymConfig.pricing.admissionFeeInr)} admission
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                    {plan.summary}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {plan.includes.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-[#E4E4E7]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePlanSelect(plan)}
                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-[#E11D48]/60 hover:bg-white/[0.08] active:scale-[0.985]"
                  >
                    Book Free Trial
                  </button>

                  <a
                    href={whatsappInquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ask about {plan.name} on WhatsApp</span>
                  </a>
                </div>
              </article>
              </HolographicTiltCard>
            );
          })}
        </div>

        <p className="mt-7 text-xs text-[#71717A]">
          {gymConfig.pricing.admissionFeeNote}
        </p>
      </RevealOnScroll>
    </section>
  );
}
