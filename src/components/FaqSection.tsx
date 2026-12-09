import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { gymConfig } from '../config/gymConfig';
import { RevealOnScroll } from './RevealOnScroll';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'free-trial',
    question: 'How does the Free Trial work at The Muscle Garage?',
    answer:
      'Booking takes 30 seconds — just fill in the Free Trial form below or message us on WhatsApp (+91 9123276303) with your preferred Morning or Evening slot. Walk in to our RajaBazar, Surajgarha floor, meet Coach Vicky, inspect the SS FIT weights & cardio machines, and try a full introductory session completely free with zero obligation.',
  },
  {
    id: 'admission-fee',
    question: 'Is there an admission fee for new members?',
    answer:
      'Yes, a simple one-time ₹100 admission fee applies only when joining as a new member — it is never charged again on renewals. Membership plans are ₹500/month (Monthly), ₹1,400 for 3 months (Quarterly), and ₹5,400 for 12 months (Yearly) with full access to both Weights and Cardio zones.',
  },
  {
    id: 'beginner-coaching',
    question: 'I am a complete beginner — will Coach Vicky help me get started?',
    answer:
      'Absolutely. Coach Vicky is present on the training floor during gym hours to guide complete beginners through proper exercise form, safe machine setup, warm-ups, and a structured weekly workout split so you build confidence and strength safely from Day 1.',
  },
  {
    id: 'timings-ladies',
    question: 'What are the Morning & Evening timings, and is it comfortable for ladies?',
    answer:
      'We are open Monday to Saturday across two convenient sessions: Morning (5:00 AM – 11:00 AM) and Evening (4:00 PM – 10:00 PM), and closed on Sundays. The floor is respectful, disciplined, and coach-supervised for both men and women — late morning (8:00 AM – 11:00 AM) and early evening (4:00 PM – 6:30 PM) are especially comfortable and less crowded.',
  },
  {
    id: 'personal-training',
    question: 'Is 1-on-1 Personal Training (PT) available?',
    answer:
      'General floor guidance and form correction are included with every standard membership. If you want dedicated 1-on-1 Personal Training with custom progression tracking, body-recomposition planning, and accountability check-ins, speak directly with Coach Vicky at the gym desk or message us on WhatsApp for PT slot availability.',
  },
];

/**
 * Compact 5-question FAQ Accordion with Framer Motion spring physics
 * placed directly above the Contact & Free Trial section.
 */
export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050507] py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.10)_0%,rgba(225,29,72,0)_70%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow-label">Quick Answers</p>
            <h2 className="font-display heading-metallic mt-2.5 text-5xl leading-[0.95] tracking-tight sm:text-6xl">
              Frequently Asked Questions
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <HelpCircle className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
            <span>{gymConfig.identity.shortLocation}</span>
          </p>
        </div>

        <div className="lux-card mt-8 divide-y divide-white/[0.07] overflow-hidden rounded-2xl">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div key={item.id} className="transition-colors">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-white/[0.025] sm:px-7 sm:py-5"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="tabular-nums font-mono text-[11px] font-semibold text-[#E11D48]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#FAFAFA] sm:text-base">
                        {item.question}
                      </span>
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                        isOpen
                          ? 'border-[#E11D48]/50 bg-[#E11D48]/15 text-[#E11D48]'
                          : 'border-white/10 bg-white/[0.03] text-[#A1A1AA]'
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { type: 'spring', stiffness: 320, damping: 32 },
                        opacity: { duration: 0.22 },
                      }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 pl-12 text-xs leading-relaxed text-[#A1A1AA] sm:px-7 sm:pb-6 sm:pl-14 sm:text-sm">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </RevealOnScroll>
    </section>
  );
}
