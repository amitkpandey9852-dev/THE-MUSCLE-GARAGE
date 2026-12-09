import { useState, type FormEvent, type RefObject } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import {
  buildWhatsAppUrl,
  formatTrialWhatsAppMessage,
  normalizeIndianPhone,
  submitToOptionalWebhook,
  validateTrialForm,
  type TrialFormErrors,
} from '../utils/enquiry';
import { GymLocationMap } from './GymLocationMap';
import { RevealOnScroll } from './RevealOnScroll';

interface TrialAndContactSectionProps {
  nameInputRef: RefObject<HTMLInputElement | null>;
  selectedPlanInterest: string;
  onClearPlanInterest: () => void;
  onEnquirySubmitted?: (payload: {
    name: string;
    phone: string;
    preferredTime: string;
    planInterest?: string;
  }) => void;
}

/**
 * Combined Free Trial booking form (with inline validation + zero-cost WhatsApp
 * handoff + optional free email webhook) and Contact / Google Map section.
 */
export function TrialAndContactSection({
  nameInputRef,
  selectedPlanInterest,
  onClearPlanInterest,
  onEnquirySubmitted,
}: TrialAndContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState(
    gymConfig.enquiry.preferredTimeOptions[0]
  );
  const [errors, setErrors] = useState<TrialFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submittedPayload, setSubmittedPayload] = useState<{
    messageText: string;
    whatsappUrl: string;
    webhookSent: boolean;
    webhookNotice?: string;
    displayName: string;
    displayPhone: string;
    displayTime: string;
  } | null>(null);

  const [copiedEnquiry, setCopiedEnquiry] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const generalWhatsAppUrl = buildWhatsAppUrl(
    gymConfig.contact.whatsappDefaultMessage
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const values = {
      name,
      phone,
      preferredTime,
      planInterest: selectedPlanInterest || undefined,
    };

    const validationErrors = validateTrialForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    const messageText = formatTrialWhatsAppMessage(values);
    const whatsappUrl = buildWhatsAppUrl(messageText);

    // Log enquiry into Admin Panel storage immediately
    onEnquirySubmitted?.({
      name: name.trim(),
      phone: normalizeIndianPhone(phone),
      preferredTime,
      planInterest: selectedPlanInterest || undefined,
    });

    const webhookResult = await submitToOptionalWebhook(values);

    setSubmittedPayload({
      messageText,
      whatsappUrl,
      webhookSent: webhookResult.sent,
      webhookNotice: webhookResult.error,
      displayName: name.trim(),
      displayPhone: `+91 ${normalizeIndianPhone(phone)}`,
      displayTime: preferredTime,
    });
    setIsSubmitting(false);
  };

  const handleResetForm = () => {
    setSubmittedPayload(null);
    setName('');
    setPhone('');
    setPreferredTime(gymConfig.enquiry.preferredTimeOptions[0]);
    setErrors({});
    setCopiedEnquiry(false);
  };

  const handleCopyText = async (text: string, target: 'enquiry' | 'address') => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'enquiry') {
        setCopiedEnquiry(true);
        setTimeout(() => setCopiedEnquiry(false), 2500);
      } else {
        setCopiedAddress(true);
        setTimeout(() => setCopiedAddress(false), 2500);
      }
    } catch {
      // Clipboard unavailable in restricted contexts — button remains harmless
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#08080B] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-[-8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.12)_0%,rgba(225,29,72,0)_70%)] blur-3xl"
      />

      <RevealOnScroll className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow-label">Book Free Trial &amp; Contact</p>
          <h2 className="font-display heading-metallic mt-2.5 text-5xl leading-[0.95] tracking-tight sm:text-6xl">
            Visit {gymConfig.identity.name} Today
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Book your free trial slot in 30 seconds or contact us directly by phone or WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Free Trial Form */}
          <div
            id="free-trial"
            className="lux-card lux-card-hover rounded-2xl p-6 sm:p-8 lg:col-span-5"
          >
            <h3 className="font-display heading-metallic text-3xl tracking-tight sm:text-4xl">
              Book Your Free Trial
            </h3>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Fill in your details below to send an instant trial request to WhatsApp ({gymConfig.contact.phoneDisplay}).
            </p>

            {selectedPlanInterest && !submittedPayload && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-[#3F3F46] bg-[#1B1B20] px-3.5 py-2.5 text-xs text-[#E4E4E7]">
                <span>
                  Selected Plan:{' '}
                  <strong className="font-semibold text-[#FAFAFA]">
                    {selectedPlanInterest}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={onClearPlanInterest}
                  aria-label="Clear selected plan"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#A1A1AA] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {submittedPayload ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-md border border-[#27272E] bg-[#101013] p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="text-base font-semibold text-[#FAFAFA]">
                      Trial Request Ready to Send
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      Tap the button below to open WhatsApp with your details pre-filled for{' '}
                      <span className="tabular-nums text-[#E4E4E7]">
                        {gymConfig.contact.phoneDisplay}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <dl className="mt-4 space-y-2 border-y border-[#27272E] py-3 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#71717A]">Name</dt>
                    <dd className="font-medium text-[#FAFAFA]">
                      {submittedPayload.displayName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#71717A]">Phone</dt>
                    <dd className="tabular-nums font-medium text-[#FAFAFA]">
                      {submittedPayload.displayPhone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#71717A]">Preferred Time</dt>
                    <dd className="font-medium text-[#FAFAFA]">
                      {submittedPayload.displayTime}
                    </dd>
                  </div>
                  {selectedPlanInterest && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717A]">Plan</dt>
                      <dd className="font-medium text-[#FAFAFA]">
                        {selectedPlanInterest}
                      </dd>
                    </div>
                  )}
                </dl>

                {submittedPayload.webhookSent && (
                  <p className="mt-3 text-xs text-[#D4D4D8]">
                    Your enquiry was also forwarded by email.
                  </p>
                )}
                {submittedPayload.webhookNotice && (
                  <p className="mt-3 text-xs text-[#A1A1AA]">
                    {submittedPayload.webhookNotice}
                  </p>
                )}

                <div className="mt-5 flex flex-col gap-2.5">
                  <a
                    href={submittedPayload.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-crimson-shimmer inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Send Enquiry on WhatsApp</span>
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(submittedPayload.messageText, 'enquiry')
                      }
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-white/25"
                    >
                      {copiedEnquiry ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#E11D48]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/[0.08] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-white"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="trial-name"
                    className="block text-xs font-semibold text-[#D4D4D8]"
                  >
                    Full Name <span className="text-[#E11D48]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="trial-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'trial-name-error' : undefined}
                    className={`mt-2 block min-h-[46px] w-full rounded-xl border bg-[#050507] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] transition-colors focus:outline-none ${
                      errors.name
                        ? 'border-[#E11D48]'
                        : 'border-white/[0.08] focus:border-[#E11D48]'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="trial-name-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* Mobile Phone */}
                <div>
                  <label
                    htmlFor="trial-phone"
                    className="block text-xs font-semibold text-[#D4D4D8]"
                  >
                    Phone / WhatsApp Number <span className="text-[#E11D48]">*</span>
                  </label>
                  <input
                    id="trial-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) {
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'trial-phone-error' : undefined}
                    className={`tabular-nums mt-2 block min-h-[46px] w-full rounded-xl border bg-[#050507] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] transition-colors focus:outline-none ${
                      errors.phone
                        ? 'border-[#E11D48]'
                        : 'border-white/[0.08] focus:border-[#E11D48]'
                    }`}
                  />
                  {errors.phone && (
                    <p
                      id="trial-phone-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {/* Preferred Time */}
                <div>
                  <label
                    htmlFor="trial-time"
                    className="block text-xs font-semibold text-[#D4D4D8]"
                  >
                    Preferred Time <span className="text-[#E11D48]">*</span>
                  </label>
                  <select
                    id="trial-time"
                    name="preferredTime"
                    value={preferredTime}
                    onChange={(e) => {
                      setPreferredTime(e.target.value);
                      if (errors.preferredTime) {
                        setErrors((prev) => ({
                          ...prev,
                          preferredTime: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(errors.preferredTime)}
                    aria-describedby={
                      errors.preferredTime ? 'trial-time-error' : undefined
                    }
                    className={`mt-2 block min-h-[46px] w-full rounded-xl border bg-[#050507] px-3.5 py-2.5 text-sm text-[#FAFAFA] transition-colors focus:outline-none ${
                      errors.preferredTime
                        ? 'border-[#E11D48]'
                        : 'border-white/[0.08] focus:border-[#E11D48]'
                    }`}
                  >
                    {gymConfig.enquiry.preferredTimeOptions.map((option) => (
                      <option key={option} value={option} className="bg-[#050507]">
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.preferredTime && (
                    <p
                      id="trial-time-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.preferredTime}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-crimson-shimmer flex min-h-[48px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Preparing Request...' : 'Continue to Book Free Trial'}
                </button>

                <p className="text-xs leading-relaxed text-[#71717A]">
                  100% free WhatsApp enquiry delivery — zero spam and instant confirmation from the gym.
                </p>
              </form>
            )}
          </div>

          {/* Right Column: Interactive Google Map + Direct Contact Actions */}
          <div className="space-y-6 lg:col-span-7">
            <GymLocationMap />

            <div className="lux-card lux-card-hover rounded-2xl p-6 sm:p-7">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#A1A1AA]">
                    <MapPin className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                    <span>Gym Address</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#FAFAFA]">
                    {gymConfig.identity.fullAddress}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={gymConfig.contact.googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#E11D48] hover:underline"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(gymConfig.identity.fullAddress, 'address')
                      }
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#E11D48]" />
                          <span>Address Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#A1A1AA]">
                    <Clock className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                    <span>Gym Timings</span>
                  </div>
                  <ul className="tabular-nums mt-2 space-y-1 text-sm text-[#FAFAFA]">
                    {gymConfig.timings.map((slot) => (
                      <li key={slot.id}>
                        <span className="text-[#A1A1AA]">{slot.label}:</span>{' '}
                        <span className="font-medium">{slot.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Direct Call, WhatsApp & Instagram Buttons */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
                <a
                  href={gymConfig.contact.phoneHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-[#FAFAFA] transition-all hover:border-white/25 hover:bg-white/[0.08] active:scale-[0.985] sm:text-sm"
                >
                  <Phone className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                  <span className="tabular-nums">
                    Call {gymConfig.contact.phoneDisplay}
                  </span>
                </a>

                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-crimson-shimmer inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-xs font-semibold text-white sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>

                <a
                  href={gymConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-[#FAFAFA] transition-all hover:border-[#E11D48]/60 hover:bg-white/[0.08] active:scale-[0.985] sm:text-sm"
                >
                  <Instagram className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                  <span>Follow on Instagram</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
