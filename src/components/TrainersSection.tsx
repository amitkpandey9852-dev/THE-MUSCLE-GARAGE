import { useState } from 'react';
import { Camera, MessageCircle, User } from 'lucide-react';
import { gymConfig, type TrainerProfile } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';
import { RevealOnScroll } from './RevealOnScroll';

function TrainerCard({ trainer }: { trainer: TrainerProfile }) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    `Hi ${gymConfig.identity.name}, I would like to book a free trial session and meet trainer ${trainer.name}.`
  );

  return (
    <article
      className={`group overflow-hidden rounded-2xl ${
        trainer.isPlaceholderProfile
          ? 'border border-dashed border-white/15 bg-[#0C0C10]/60 backdrop-blur-md'
          : 'lux-card lux-card-hover'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Portrait */}
        <div
          className={`relative flex flex-col items-center justify-center border-b border-white/[0.07] bg-[#0A0A0E] text-center sm:col-span-5 sm:border-b-0 sm:border-r ${
            trainer.photoUrl && !photoFailed
              ? 'h-[340px] overflow-hidden p-0 sm:h-auto sm:min-h-[340px]'
              : 'min-h-[240px] p-6 sm:min-h-[280px]'
          }`}
        >
          {trainer.photoUrl && !photoFailed ? (
            <>
              <img
                src={trainer.photoUrl}
                alt={`${trainer.name} — ${trainer.role} at ${gymConfig.identity.name}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="h-full w-full object-cover object-[50%_24%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_45px_rgba(0,0,0,0.65)]"
              />
            </>
          ) : (
            <div className="flex max-w-[200px] flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#A1A1AA]">
                {trainer.isPlaceholderProfile ? (
                  <Camera className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <User className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <p className="mt-4 text-xs font-semibold text-[#D4D4D8]">
                Trainer Photo Pending
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#71717A]">
                {trainer.photoPlaceholderNote}
              </p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E11D48]">
              <span>{trainer.role}</span>
            </p>

            <h3 className="font-display heading-metallic mt-2 text-4xl tracking-wide sm:text-5xl">
              {trainer.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
              {trainer.experienceNote}
            </p>

            <dl className="mt-5 space-y-3 border-t border-white/[0.07] pt-4 text-xs sm:text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Specialties
                </dt>
                <dd className="mt-1 text-[#E4E4E7]">
                  {trainer.specialtiesPlaceholder}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Role &amp; Background
                </dt>
                <dd className="mt-1 text-[#E4E4E7]">
                  {trainer.certificationsPlaceholder}
                </dd>
              </div>
            </dl>
          </div>

          {!trainer.isPlaceholderProfile && (
            <div className="mt-6 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-[#E11D48]/60 hover:bg-white/[0.08] hover:shadow-[0_0_24px_rgba(225,29,72,0.22)] active:scale-[0.985]"
              >
                <MessageCircle className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                <span>Message to Train with {trainer.name}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Showcases confirmed trainer Vicky in a luxury editorial profile card.
 */
export function TrainersSection() {
  return (
    <section
      id="trainers"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#08080B] py-16 sm:py-24"
    >
      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow-label">Floor Coaching</p>
          <h2 className="font-display heading-metallic mt-2.5 text-4xl tracking-wide sm:text-5xl lg:text-6xl">
            Meet Your Trainer on the Floor
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Hands-on guidance during morning and evening sessions for strength training, conditioning, and safe beginner form.
          </p>
        </div>

        <div
          className={`mt-10 grid grid-cols-1 gap-6 ${
            gymConfig.trainers.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl'
          }`}
        >
          {gymConfig.trainers.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>
      </RevealOnScroll>
    </section>
  );
}
