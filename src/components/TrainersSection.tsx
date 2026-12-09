import { useState } from 'react';
import { Camera, MessageCircle, User } from 'lucide-react';
import { gymConfig, type TrainerProfile } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';

function TrainerCard({ trainer }: { trainer: TrainerProfile }) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    `Hi ${gymConfig.identity.name}, I would like to book a free trial session and meet trainer ${trainer.name}.`
  );

  return (
    <article
      className={`overflow-hidden rounded-lg border ${
        trainer.isPlaceholderProfile
          ? 'border-dashed border-[#3F3F46] bg-[#141417]/60'
          : 'border-[#27272E] bg-[#141417]'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Portrait / Clearly Marked Photo Placeholder */}
        <div
          className={`relative flex flex-col items-center justify-center border-b border-[#27272E] bg-[#1B1B20] text-center sm:col-span-5 sm:border-b-0 sm:border-r ${
            trainer.photoUrl && !photoFailed
              ? 'h-[340px] overflow-hidden p-0 sm:h-auto sm:min-h-[320px]'
              : 'min-h-[240px] p-6 sm:min-h-[280px]'
          }`}
        >
          {trainer.photoUrl && !photoFailed ? (
            <img
              src={trainer.photoUrl}
              alt={`${trainer.name} — ${trainer.role} at ${gymConfig.identity.name}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="h-full w-full object-cover object-[50%_24%]"
            />
          ) : (
            <div className="flex max-w-[200px] flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#3F3F46] bg-[#141417] text-[#A1A1AA]">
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
        <div className="flex flex-col justify-between p-6 sm:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#A1A1AA]">
              <span>{trainer.role}</span>
              {trainer.isPlaceholderProfile && (
                <>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span className="text-[#71717A]">Editable Placeholder</span>
                </>
              )}
            </p>

            <h3 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-[#FAFAFA]">
              {trainer.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
              {trainer.experienceNote}
            </p>

            <dl className="mt-5 space-y-3 border-t border-[#27272E] pt-4 text-xs sm:text-sm">
              <div>
                <dt className="font-semibold text-[#A1A1AA]">Specialties</dt>
                <dd className="mt-0.5 text-[#E4E4E7]">
                  {trainer.specialtiesPlaceholder}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#A1A1AA]">
                  Role &amp; Background
                </dt>
                <dd className="mt-0.5 text-[#E4E4E7]">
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
                className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#1B1B20] px-4 py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#71717A] hover:bg-[#24242B]"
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
 * Showcases confirmed trainer Vicky alongside an optional editable slot.
 * Strictly avoids fabricating portraits, certifications, or experience claims.
 */
export function TrainersSection() {
  return (
    <section
      id="trainers"
      className="border-b border-[#27272E] bg-[#101013] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
            Trainers
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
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
      </div>
    </section>
  );
}
