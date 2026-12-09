import { Check, MessageCircle } from 'lucide-react';
import { gymConfig, type MembershipPlan } from '../config/gymConfig';
import { buildWhatsAppUrl, formatInr } from '../utils/enquiry';

interface PlansSectionProps {
  onSelectPlanForTrial: (planLabel: string) => void;
}

/**
 * Transparent membership pricing section listing exact Monthly, Quarterly,
 * and Yearly fees plus the one-time ₹100 admission fee with zero invented perks.
 */
export function PlansSection({ onSelectPlanForTrial }: PlansSectionProps) {
  const handlePlanSelect = (plan: MembershipPlan) => {
    const label = `${plan.name} (${formatInr(plan.priceInr)} / ${plan.durationLabel})`;
    onSelectPlanForTrial(label);
  };

  return (
    <section
      id="plans"
      className="border-b border-[#27272E] bg-[#101013] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
              Membership Plans
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
              Clear, Straightforward Gym Fees
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Choose Monthly, Quarterly, or Yearly membership. Try the gym first with a free trial visit before deciding.
            </p>
          </div>

          <p className="tabular-nums text-sm font-medium text-[#D4D4D8]">
            Admission Fee: <span className="font-semibold text-[#FAFAFA]">{formatInr(gymConfig.pricing.admissionFeeInr)}</span> (one-time)
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {gymConfig.pricing.plans.map((plan) => {
            const whatsappInquiryUrl = buildWhatsAppUrl(
              `Hi ${gymConfig.identity.name}, I am interested in the ${plan.name} plan (${formatInr(plan.priceInr)} + ${formatInr(gymConfig.pricing.admissionFeeInr)} admission fee). Please share joining details.`
            );

            return (
              <article
                key={plan.id}
                className={`flex flex-col justify-between rounded-lg border p-6 sm:p-7 ${
                  plan.featured
                    ? 'border-[#E11D48] bg-[#16161B]'
                    : 'border-[#27272E] bg-[#141417]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
                      {plan.name}
                    </h3>
                    <span className="text-xs font-medium text-[#A1A1AA]">
                      {plan.durationLabel}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2 border-b border-[#27272E] pb-5">
                    <span className="font-display tabular-nums text-5xl font-bold tracking-tight text-[#FAFAFA]">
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
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                      plan.featured
                        ? 'bg-[#E11D48] text-white hover:bg-[#BE123C]'
                        : 'border border-[#3F3F46] bg-[#1B1B20] text-[#FAFAFA] hover:border-[#71717A] hover:bg-[#24242B]'
                    }`}
                  >
                    Book Free Trial
                  </button>

                  <a
                    href={whatsappInquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ask about {plan.name} on WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-[#71717A]">
          {gymConfig.pricing.admissionFeeNote}
        </p>
      </div>
    </section>
  );
}
