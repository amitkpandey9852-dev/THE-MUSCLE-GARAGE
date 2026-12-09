import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquarePlus,
  Star,
} from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import type { GymStore, MemberReviewRecord } from '../utils/gymStore';

interface FeedbackSectionProps {
  reviews: MemberReviewRecord[];
  requireApproval: boolean;
  onSubmitReview: GymStore['submitReview'];
}

const WORKOUT_GOAL_OPTIONS = [
  'Strength & Muscle Gain',
  'Weight Loss & Conditioning',
  'General Fitness',
  'Beginner Experience',
  'Cardio & Stamina',
  'Other',
];

function formatReviewDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= rating
              ? 'fill-[#E11D48] text-[#E11D48]'
              : 'text-[#3F3F46]'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/**
 * Interactive Member Reviews & Feedback section placed directly above Contact.
 * Displays approved member reviews and lets visitors/members submit their own
 * feedback persisted to localStorage (and optional Supabase sync if configured).
 */
export function FeedbackSection({
  reviews,
  requireApproval,
  onSubmitReview,
}: FeedbackSectionProps) {
  const approvedReviews = reviews.filter((r) => r.status === 'approved');

  const averageRating =
    approvedReviews.length > 0
      ? (
          approvedReviews.reduce((acc, item) => acc + item.rating, 0) /
          approvedReviews.length
        ).toFixed(1)
      : null;

  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [goalPreset, setGoalPreset] = useState(WORKOUT_GOAL_OPTIONS[0]);
  const [customGoal, setCustomGoal] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    goal?: string;
    message?: string;
  }>({});
  const [submittedNotice, setSubmittedNotice] = useState<{
    status: 'approved' | 'pending';
    reviewerName: string;
  } | null>(null);

  const activeStars = hoverRating ?? rating;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const resolvedGoal =
      goalPreset === 'Other' ? customGoal.trim() : goalPreset;
    const trimmedMessage = message.trim();

    const nextErrors: { name?: string; goal?: string; message?: string } = {};
    if (!trimmedName) {
      nextErrors.name = 'Please enter your name.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 60) {
      nextErrors.name = 'Keep name under 60 characters.';
    }

    if (!resolvedGoal) {
      nextErrors.goal = 'Please enter your workout goal or experience.';
    }

    if (!trimmedMessage) {
      nextErrors.message = 'Please write a short review message.';
    } else if (trimmedMessage.length < 10) {
      nextErrors.message = 'Please share at least 10 characters of feedback.';
    } else if (trimmedMessage.length > 500) {
      nextErrors.message = 'Keep your review under 500 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const created = onSubmitReview({
      name: trimmedName,
      rating,
      goal: resolvedGoal,
      message: trimmedMessage,
    });

    setSubmittedNotice({
      status: created.status === 'pending' ? 'pending' : 'approved',
      reviewerName: created.name,
    });
    setName('');
    setRating(5);
    setHoverRating(null);
    setGoalPreset(WORKOUT_GOAL_OPTIONS[0]);
    setCustomGoal('');
    setMessage('');
    setErrors({});
  };

  return (
    <section
      id="feedback"
      className="border-b border-[#27272E] bg-[#0A0A0B] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#E11D48]">
              Member Reviews &amp; Feedback
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FAFAFA] sm:text-5xl">
              What Members Say About {gymConfig.identity.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Read real reviews from members training in Surajgarha, or share your own experience below.
            </p>
          </div>

          {averageRating && (
            <div className="flex shrink-0 items-center gap-3 rounded-md border border-[#27272E] bg-[#141417] px-4 py-2.5">
              <Star
                className="h-4 w-4 fill-[#E11D48] text-[#E11D48]"
                aria-hidden="true"
              />
              <div className="tabular-nums text-xs">
                <span className="text-base font-bold text-[#FAFAFA]">
                  {averageRating}
                </span>
                <span className="text-[#71717A]"> / 5</span>
                <span className="mx-2 text-[#3F3F46]">·</span>
                <span className="text-[#A1A1AA]">
                  {approvedReviews.length}{' '}
                  {approvedReviews.length === 1 ? 'Review' : 'Reviews'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Approved Member Reviews */}
          <div className="lg:col-span-7">
            {approvedReviews.length === 0 ? (
              <div className="flex flex-col items-start justify-center rounded-lg border border-dashed border-[#3F3F46] bg-[#141417]/60 p-8 sm:p-10">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#27272E] bg-[#1B1B20] text-[#E11D48]">
                  <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-2xl font-bold tracking-tight text-[#FAFAFA]">
                  Be the First to Leave a Review
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
                  We only publish genuine reviews submitted by real visitors and members of {gymConfig.identity.name}. Share your training experience using the form alongside.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {approvedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col justify-between rounded-lg border border-[#27272E] bg-[#141417] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <StarDisplay rating={review.rating} />
                        <span className="tabular-nums text-[11px] text-[#71717A]">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>

                      <p className="mt-3.5 text-sm leading-relaxed text-[#D4D4D8]">
                        “{review.message}”
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#27272E] pt-3.5">
                      <p className="text-sm font-semibold text-[#FAFAFA]">
                        {review.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {review.goal}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Submit Feedback Form */}
          <div className="rounded-lg border border-[#27272E] bg-[#141417] p-6 sm:p-7 lg:col-span-5">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#FAFAFA]">
              Share Your Feedback
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
              {requireApproval
                ? 'New reviews appear on the page once approved by gym management.'
                : 'Your review is saved immediately and helps local members know what to expect.'}
            </p>

            {submittedNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 flex items-start gap-2.5 rounded-md border border-[#3F3F46] bg-[#101013] p-3.5 text-xs text-[#E4E4E7]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-[#FAFAFA]">
                    Thank you, {submittedNotice.reviewerName}!
                  </p>
                  <p className="mt-0.5 text-[#A1A1AA]">
                    {submittedNotice.status === 'pending'
                      ? 'Your feedback has been received and will appear once approved by the gym admin.'
                      : 'Your review is now live in the Member Reviews list.'}
                  </p>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-5 space-y-4"
            >
              {/* Reviewer Name */}
              <div>
                <label
                  htmlFor="feedback-name"
                  className="block text-xs font-semibold text-[#D4D4D8]"
                >
                  Your Name <span className="text-[#E11D48]">*</span>
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.name)}
                  className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-[#0A0A0B] px-3.5 py-2 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:outline-none ${
                    errors.name
                      ? 'border-[#E11D48]'
                      : 'border-[#27272E] focus:border-[#E11D48]'
                  }`}
                />
                {errors.name && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              {/* 1-5 Star Rating Picker */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D4D4D8]">
                    Rating <span className="text-[#E11D48]">*</span>
                  </span>
                  <span className="tabular-nums text-xs font-medium text-[#A1A1AA]">
                    {activeStars} / 5 {activeStars === 1 ? 'Star' : 'Stars'}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Rating out of 5 stars"
                  onMouseLeave={() => setHoverRating(null)}
                  className="mt-1.5 flex items-center gap-1.5 rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 py-2"
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const selected = value <= activeStars;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                        onMouseEnter={() => setHoverRating(value)}
                        onClick={() => setRating(value)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded transition-transform hover:scale-110 focus:outline-none focus:ring-1 focus:ring-[#E11D48]"
                      >
                        <Star
                          className={`h-5 w-5 transition-colors ${
                            selected
                              ? 'fill-[#E11D48] text-[#E11D48]'
                              : 'text-[#52525B]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Workout Goal / Experience */}
              <div>
                <label
                  htmlFor="feedback-goal"
                  className="block text-xs font-semibold text-[#D4D4D8]"
                >
                  Workout Goal / Experience{' '}
                  <span className="text-[#E11D48]">*</span>
                </label>
                <select
                  id="feedback-goal"
                  value={goalPreset}
                  onChange={(e) => {
                    setGoalPreset(e.target.value);
                    if (errors.goal) {
                      setErrors((prev) => ({ ...prev, goal: undefined }));
                    }
                  }}
                  className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                >
                  {WORKOUT_GOAL_OPTIONS.map((option) => (
                    <option
                      key={option}
                      value={option}
                      className="bg-[#0A0A0B]"
                    >
                      {option}
                    </option>
                  ))}
                </select>

                {goalPreset === 'Other' && (
                  <input
                    type="text"
                    placeholder="e.g., 6 months member, Fat loss"
                    value={customGoal}
                    onChange={(e) => {
                      setCustomGoal(e.target.value);
                      if (errors.goal) {
                        setErrors((prev) => ({ ...prev, goal: undefined }));
                      }
                    }}
                    className={`mt-2 block min-h-[42px] w-full rounded-md border bg-[#0A0A0B] px-3.5 py-2 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:outline-none ${
                      errors.goal
                        ? 'border-[#E11D48]'
                        : 'border-[#27272E] focus:border-[#E11D48]'
                    }`}
                  />
                )}
                {errors.goal && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.goal}</span>
                  </p>
                )}
              </div>

              {/* Review Message */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="feedback-message"
                    className="block text-xs font-semibold text-[#D4D4D8]"
                  >
                    Review Message <span className="text-[#E11D48]">*</span>
                  </label>
                  <span className="tabular-nums text-[11px] text-[#71717A]">
                    {message.length}/500
                  </span>
                </div>
                <textarea
                  id="feedback-message"
                  rows={3}
                  maxLength={500}
                  placeholder="How are the machines, atmosphere, and guidance?"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) {
                      setErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.message)}
                  className={`mt-1.5 block w-full resize-none rounded-md border bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:outline-none ${
                    errors.message
                      ? 'border-[#E11D48]'
                      : 'border-[#27272E] focus:border-[#E11D48]'
                  }`}
                />
                {errors.message && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE123C]"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
