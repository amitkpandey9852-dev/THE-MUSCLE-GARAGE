import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Dumbbell,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { gymConfig } from '../config/gymConfig';

type CoachMode = 'diet' | 'workout';
type DietType = 'veg' | 'non-veg';
type DietGoal = 'Muscle Gain' | 'Fat Loss' | 'General Fitness';
type DietStyle = 'Desi Budget Diet' | 'High-Protein Gym Diet';
type WorkoutExperience = 'Beginner' | 'Intermediate';
type WorkoutDaysPerWeek = '3 Days' | '5 Days' | '6 Days';
type WorkoutGoal = 'Muscle Gain' | 'Fat Loss' | 'Strength';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  mode: CoachMode;
  text: string;
  dietType?: DietType;
  goal?: DietGoal;
  style?: DietStyle;
  experience?: WorkoutExperience;
  daysPerWeek?: WorkoutDaysPerWeek;
  workoutGoal?: WorkoutGoal;
}

export interface DietCoachPrefill {
  id: number;
  dietType: DietType;
  goal: DietGoal;
  prompt: string;
}

interface DietCoachDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onBookFreeTrial: () => void;
  memberName?: string;
  prefillRequest?: DietCoachPrefill | null;
}

const MAX_SESSION_MESSAGES = 15;
const SESSION_COUNT_KEY = 'tmg_diet_coach_msg_count_v1';

const DIET_GOALS: DietGoal[] = ['Muscle Gain', 'Fat Loss', 'General Fitness'];
const DIET_STYLES: DietStyle[] = ['Desi Budget Diet', 'High-Protein Gym Diet'];

const WORKOUT_EXPERIENCES: WorkoutExperience[] = ['Beginner', 'Intermediate'];
const WORKOUT_DAYS: WorkoutDaysPerWeek[] = ['3 Days', '5 Days', '6 Days'];
const WORKOUT_GOALS: WorkoutGoal[] = ['Muscle Gain', 'Fat Loss', 'Strength'];

const DIET_STARTER_PROMPTS = [
  '₹1500/month budget mein protein diet batao',
  'Subah 6 baje workout ke pehle kya khau?',
  'Post-workout recovery ke liye best Indian meal kya hai?',
];

const WORKOUT_STARTER_PROMPTS = [
  'Beginner ke liye 5-day muscle gain workout split batao',
  'Fat loss ke liye weight training aur cardio kaise combine karein?',
  'Bench press aur squat mein injury-free form tips do',
];

function readSessionCount(): number {
  try {
    const raw = window.sessionStorage.getItem(SESSION_COUNT_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeSessionCount(count: number): void {
  try {
    window.sessionStorage.setItem(SESSION_COUNT_KEY, String(count));
  } catch {
    // Ignore storage errors in private browsing
  }
}

const NOT_CONFIGURED_MESSAGE =
  'AI Fitness Coach is not configured yet. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables and redeploy (or set VITE_GEMINI_API_KEY for static previews).';

interface FallbackPayload {
  mode: CoachMode;
  dietType: DietType;
  goal: DietGoal;
  style: DietStyle;
  experience: WorkoutExperience;
  daysPerWeek: WorkoutDaysPerWeek;
  workoutGoal: WorkoutGoal;
  message: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  memberName?: string;
}

function buildStaticFallbackSystemInstruction(payload: FallbackPayload): string {
  const memberGreeting = payload.memberName
    ? `You are speaking with gym member ${payload.memberName}.`
    : 'You are speaking with a visitor or member of THE MUSCLE GARAGE.';

  if (payload.mode === 'workout') {
    return [
      'You are the official AI Workout Planner for THE MUSCLE GARAGE — a gym in RajaBazar, Surajgarha led by Head Coach Vicky.',
      memberGreeting,
      '',
      'SELECTED WORKOUT PREFERENCES:',
      `- Experience Level: ${payload.experience}`,
      `- Training Frequency: ${payload.daysPerWeek} per week`,
      `- Primary Goal: ${payload.workoutGoal}`,
      '',
      'WORKOUT COACHING RULES:',
      '1. Provide a clear day-by-day workout split matching the selected frequency (keep Sunday as Rest & Recovery since the gym is open Monday–Saturday).',
      '2. For each exercise, specify Sets × Reps, Rest Time, and a concise form tip.',
      '3. Include a brief 5–8 minute warm-up and progressive overload advice tailored to the experience level.',
      '4. Understand and reply naturally in English or Hinglish matching the user language.',
      '5. Keep advice practical, injury-safe, and formatted with clean headings and bullet points.',
    ].join('\n');
  }

  const strictDietRule =
    payload.dietType === 'veg'
      ? `STRICT DIET RULE — VEGETARIAN (VEG) ONLY:
- NEVER suggest, mention, or recommend eggs, egg whites, omelette, chicken, fish, mutton, prawns, seafood, or any meat.
- Build meals exclusively around practical Indian vegetarian foods: paneer, soya chunks/soya bhurji, curd/dahi, dal, rajma, chole, roasted chana, sattu, milk, oats, besan chilla, moong dal chilla, peanuts/peanut butter, tofu, whey/plant protein (optional), roti, rice, seasonal sabzi, and fruits.`
      : `STRICT DIET RULE — NON-VEGETARIAN (NON-VEG):
- Include whole eggs, egg whites, chicken breast/curry, or fish alongside everyday Indian staples like roti, rice, dal, curd, oats, roasted chana, and seasonal vegetables.`;

  return [
    'You are the official AI Diet & Fitness Coach for THE MUSCLE GARAGE — a gym in RajaBazar, Surajgarha led by Head Coach Vicky.',
    memberGreeting,
    '',
    'SELECTED USER PREFERENCES:',
    `- Diet Type: ${payload.dietType === 'veg' ? 'Vegetarian (Strict Veg)' : 'Non-Vegetarian (Non-Veg)'}`,
    `- Primary Goal: ${payload.goal}`,
    `- Budget / Style: ${payload.style}`,
    '',
    strictDietRule,
    '',
    'COACHING & FORMATTING RULES:',
    '1. When generating a daily diet plan, structure it clearly into 7 Indian meal slots: Early Morning, Breakfast, Pre-Workout, Post-Workout, Lunch, Evening Snack, and Dinner.',
    '2. Include approximate daily total calories (kcal) and protein (grams), plus realistic portion sizes.',
    '3. Understand and reply naturally in English or Hinglish matching the user language.',
    '4. Respect monthly/daily budget constraints (e.g., ₹1500/month) with affordable Indian staples.',
    '5. Keep answers practical, encouraging, safe, and scannable with clean headings and bullet points.',
  ].join('\n');
}

function getStaticPreviewApiKey(): string {
  const env = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const key = (env?.VITE_GEMINI_API_KEY ?? '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return '';
  }
  return key;
}

async function callStaticPreviewGemini(
  apiKey: string,
  payload: FallbackPayload
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...payload.history.slice(-12).map((item) => ({
      role: item.role === 'model' ? 'model' : 'user',
      parts: [{ text: item.text }],
    })),
    {
      role: 'user',
      parts: [{ text: payload.message }],
    },
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildStaticFallbackSystemInstruction(payload) }],
      },
      contents,
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 1600,
      },
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
        'Gemini API request failed in static preview mode. Please verify VITE_GEMINI_API_KEY.'
    );
  }

  const reply = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!reply) {
    throw new Error('Could not generate a coaching response. Please try again.');
  }

  return reply;
}

/**
 * Safely renders inline **bold** segments into React nodes (never uses raw HTML).
 */
function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#FAFAFA]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Safe plain-React formatter for AI meal plans, workout splits & Hinglish coaching responses.
 */
function FormattedCoachMessage({ text }: { text: string }) {
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1.5" />;
        }

        if (/^#{1,3}\s+/.test(line)) {
          const clean = line.replace(/^#{1,3}\s+/, '').replace(/\*\*/g, '');
          return (
            <p
              key={idx}
              className="pt-2 font-display text-lg tracking-wide text-[#FAFAFA]"
            >
              {clean}
            </p>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          const content = line.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span
                aria-hidden="true"
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E11D48]"
              />
              <span>{renderInlineBold(content)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

/**
 * Public AI Diet & Workout Coach powered by server-side Gemini API.
 * Features a top-level mode switcher ("Diet Coach" vs "Workout Planner"),
 * strict Veg/Non-Veg meal planning, structured day-by-day workout splits,
 * one-click WhatsApp copy, and session message rate-limiting.
 */
export function DietCoachDrawer({
  isOpen,
  onOpen,
  onClose,
  onBookFreeTrial,
  memberName,
  prefillRequest,
}: DietCoachDrawerProps) {
  const [coachMode, setCoachMode] = useState<CoachMode>('diet');

  // Diet Coach state
  const [dietType, setDietType] = useState<DietType>('veg');
  const [goal, setGoal] = useState<DietGoal>('Muscle Gain');
  const [style, setStyle] = useState<DietStyle>('Desi Budget Diet');

  // Workout Planner state
  const [experience, setExperience] = useState<WorkoutExperience>('Beginner');
  const [daysPerWeek, setDaysPerWeek] = useState<WorkoutDaysPerWeek>('5 Days');
  const [workoutGoal, setWorkoutGoal] = useState<WorkoutGoal>('Muscle Gain');

  // Shared chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessionCount, setSessionCount] = useState<number>(() => readSessionCount());
  const [prefillNotice, setPrefillNotice] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastPrefillIdRef = useRef<number | null>(null);

  const remainingMessages = Math.max(0, MAX_SESSION_MESSAGES - sessionCount);
  const limitReached = remainingMessages === 0;

  useEffect(() => {
    if (!prefillRequest || prefillRequest.id === lastPrefillIdRef.current) return;
    lastPrefillIdRef.current = prefillRequest.id;
    setCoachMode('diet');
    setDietType(prefillRequest.dietType);
    setGoal(prefillRequest.goal);
    setInput(prefillRequest.prompt);
    setPrefillNotice(true);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
  }, [prefillRequest]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const sendPrompt = async (promptText: string, explicitMode?: CoachMode) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading || limitReached) return;

    const activeMode = explicitMode ?? coachMode;
    setErrorMsg('');

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      mode: activeMode,
      text: trimmed,
      dietType,
      goal,
      style,
      experience,
      daysPerWeek,
      workoutGoal,
    };

    const historyForApi = messages
      .filter((m) => m.mode === activeMode)
      .slice(-12)
      .map((m) => ({
        role: m.role,
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setPrefillNotice(false);
    setIsLoading(true);

    const requestPayload: FallbackPayload = {
      mode: activeMode,
      dietType,
      goal,
      style,
      experience,
      daysPerWeek,
      workoutGoal,
      message: trimmed,
      history: historyForApi,
      memberName,
    };

    try {
      let replyText = '';
      let shouldTryStaticFallback = false;

      try {
        const response = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
        });

        const contentType = response.headers.get('content-type') || '';
        const isJsonResponse = contentType.includes('application/json');
        const data = isJsonResponse
          ? ((await response.json().catch(() => ({}))) as {
              reply?: string;
              error?: string;
            })
          : {};

        if (response.ok && data.reply) {
          replyText = data.reply;
        } else if (
          response.status === 404 ||
          response.status === 405 ||
          response.status === 503 ||
          !isJsonResponse
        ) {
          // Static preview (no /api/coach route) or unconfigured server key
          shouldTryStaticFallback = true;
        } else {
          setErrorMsg(
            data.error ||
              'Could not generate a response right now. Please try again.'
          );
          setIsLoading(false);
          return;
        }
      } catch {
        // Network error reaching /api/coach (e.g. static preview without serverless backend)
        shouldTryStaticFallback = true;
      }

      if (!replyText && shouldTryStaticFallback) {
        const staticApiKey = getStaticPreviewApiKey();
        if (!staticApiKey) {
          setErrorMsg(NOT_CONFIGURED_MESSAGE);
          setIsLoading(false);
          return;
        }

        try {
          replyText = await callStaticPreviewGemini(
            staticApiKey,
            requestPayload
          );
        } catch (fallbackErr) {
          const fallbackMsg =
            fallbackErr instanceof Error
              ? fallbackErr.message
              : 'Could not reach the AI Coach in static preview mode.';
          setErrorMsg(fallbackMsg);
          setIsLoading(false);
          return;
        }
      }

      if (!replyText) {
        setErrorMsg(
          'Could not generate a response right now. Please try again.'
        );
        setIsLoading(false);
        return;
      }

      const nextCount = sessionCount + 1;
      setSessionCount(nextCount);
      writeSessionCount(nextCount);

      const coachMessage: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        mode: activeMode,
        text: replyText,
        dietType,
        goal,
        style,
        experience,
        daysPerWeek,
        workoutGoal,
      };
      setMessages((prev) => [...prev, coachMessage]);
    } catch {
      setErrorMsg(
        'Network error while reaching the AI Coach. Please check your connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendPrompt(input);
  };

  const handleGenerateFullDietPlan = () => {
    const dietLabel =
      dietType === 'veg' ? 'strict Vegetarian (no eggs, no meat)' : 'Non-Vegetarian';
    const prompt = `Create a complete, practical 7-meal Indian gym diet plan (Early Morning, Breakfast, Pre-Workout, Post-Workout, Lunch, Evening Snack, Dinner) for ${goal} using a ${style} approach. Strict diet preference: ${dietLabel}. Include approximate daily calories and protein grams.`;
    void sendPrompt(prompt, 'diet');
  };

  const handleGenerateWorkoutSplit = () => {
    const prompt = `Create a structured day-by-day ${daysPerWeek}/week gym workout split for an ${experience} lifter targeting ${workoutGoal} at The Muscle Garage. Include warm-up, exact sets, reps, rest times, and practical beginner-friendly form tips for each exercise (keep Sunday as Rest & Recovery).`;
    void sendPrompt(prompt, 'workout');
  };

  const handleCopyPlan = async (msg: ChatMessage) => {
    const header =
      msg.mode === 'workout'
        ? `${gymConfig.identity.name} — AI Workout Plan (${msg.experience ?? experience} · ${msg.daysPerWeek ?? daysPerWeek} · ${msg.workoutGoal ?? workoutGoal})\n\n`
        : `${gymConfig.identity.name} — AI Diet Plan (${msg.dietType === 'veg' ? 'Strict Veg' : 'Non-Veg'} · ${msg.goal ?? goal} · ${msg.style ?? style})\n\n`;
    const cleanText = msg.text.replace(/\*\*/g, '');
    const footer = `\n\n— Generated at ${gymConfig.identity.name}, RajaBazar, Surajgarha (Call/WhatsApp: ${gymConfig.contact.phoneDisplay})`;
    try {
      await navigator.clipboard.writeText(`${header}${cleanText}${footer}`);
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === msg.id ? null : current));
      }, 2500);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const handleBookTrialClick = () => {
    onClose();
    onBookFreeTrial();
  };

  const visibleStarterPrompts =
    coachMode === 'workout' ? WORKOUT_STARTER_PROMPTS : DIET_STARTER_PROMPTS;

  return (
    <>
      {/* Sleek Floating "AI Coach" Button (cleanly positioned above mobile bottom bar) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="ai-coach-fab"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={onOpen}
            aria-label="Open AI Diet & Workout Coach"
            className="fixed bottom-16 right-3 z-40 inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full border border-white/15 bg-[#0C0C10]/85 pl-2.5 pr-4 text-xs font-semibold text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_34px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-colors duration-200 hover:border-[#E11D48]/60 hover:bg-[#121218] hover:shadow-[0_0_30px_rgba(225,29,72,0.34)] md:bottom-6 md:right-6 md:text-sm"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E11D48] text-white shadow-[0_0_18px_rgba(225,29,72,0.55)]">
              {coachMode === 'workout' ? (
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Utensils className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <span>AI Fitness Coach</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Responsive Chat Drawer with Spring Physics */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="ai-coach-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="AI Diet & Workout Coach"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex justify-end bg-[#050507]/80 backdrop-blur-md"
          >
            <motion.div
              key="ai-coach-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onClick={(event) => event.stopPropagation()}
              className="flex h-full w-full max-w-xl flex-col border-l border-white/[0.08] bg-[#050507]/95 shadow-2xl backdrop-blur-xl will-change-transform"
            >
            {/* Drawer Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0C0C10]/90 px-4 py-3.5 backdrop-blur-md sm:px-5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{gymConfig.identity.name}</span>
                </div>
                <h2 className="font-display heading-metallic mt-0.5 truncate text-2xl tracking-tight sm:text-3xl">
                  {coachMode === 'workout'
                    ? 'AI Workout Planner'
                    : 'AI Diet & Fitness Coach'}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="tabular-nums text-[11px] font-medium text-[#A1A1AA]">
                  {remainingMessages}/{MAX_SESSION_MESSAGES} left
                </span>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setErrorMsg('');
                    }}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#A1A1AA] hover:border-white/25 hover:text-[#FAFAFA]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close AI Coach"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FAFAFA] hover:border-[#E11D48]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mode Switcher + Context Controls */}
            <div className="shrink-0 space-y-3 border-b border-white/[0.07] bg-[#08080B] px-4 py-3.5 sm:px-5">
              {/* Top Mode Switcher: Diet Coach vs Workout Planner */}
              <div
                role="tablist"
                aria-label="AI Coach Mode"
                className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-[#050507] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={coachMode === 'diet'}
                  onClick={() => setCoachMode('diet')}
                  className={`flex min-h-[38px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-all ${
                    coachMode === 'diet'
                      ? 'bg-[#E11D48] text-white shadow-[0_0_20px_rgba(225,29,72,0.38)]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Diet Coach</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={coachMode === 'workout'}
                  onClick={() => setCoachMode('workout')}
                  className={`flex min-h-[38px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-all ${
                    coachMode === 'workout'
                      ? 'bg-[#E11D48] text-white shadow-[0_0_20px_rgba(225,29,72,0.38)]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Workout Planner</span>
                </button>
              </div>

              {coachMode === 'diet' ? (
                <>
                  {/* Strict Veg vs Non-Veg Segmented Control */}
                  <div>
                    <div
                      role="radiogroup"
                      aria-label="Diet Type"
                      className="grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-[#050507] p-1"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={dietType === 'veg'}
                        onClick={() => setDietType('veg')}
                        className={`flex min-h-[36px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors ${
                          dietType === 'veg'
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50'
                            : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-400"
                        />
                        <span>Vegetarian (Veg)</span>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={dietType === 'non-veg'}
                        onClick={() => setDietType('non-veg')}
                        className={`flex min-h-[36px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors ${
                          dietType === 'non-veg'
                            ? 'bg-[#E11D48]/20 text-[#FDA4AF] ring-1 ring-[#E11D48]/60'
                            : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#E11D48]"
                        />
                        <span>Non-Vegetarian (Non-Veg)</span>
                      </button>
                    </div>

                    <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
                      {dietType === 'veg'
                        ? 'Strict Veg: Paneer, soya chunks, curd, dal, chana, sattu, milk, oats & whey/plant protein (zero eggs or meat).'
                        : 'Non-Veg: Boiled eggs, chicken breast, fish alongside everyday Indian gym staples.'}
                    </p>
                  </div>

                  {/* Goal & Style Quick-Select Chips */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {DIET_GOALS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setGoal(item)}
                          className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                            goal === item
                              ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                              : 'border-white/[0.08] bg-[#0C0C10] text-[#A1A1AA] hover:text-[#FAFAFA]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {DIET_STYLES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setStyle(item)}
                          className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-medium transition-colors ${
                            style === item
                              ? 'border-white/30 bg-white/[0.08] text-[#FAFAFA]'
                              : 'border-white/[0.08] bg-[#0C0C10] text-[#A1A1AA] hover:text-[#FAFAFA]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading || limitReached}
                    onClick={handleGenerateFullDietPlan}
                    className="btn-crimson-shimmer flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Generate Full 7-Meal {dietType === 'veg' ? 'Veg' : 'Non-Veg'} Diet Plan
                    </span>
                  </button>
                </>
              ) : (
                <>
                  {/* Experience Segmented Toggle */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
                        Experience
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Training Experience"
                        className="inline-grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-[#050507] p-0.5"
                      >
                        {WORKOUT_EXPERIENCES.map((level) => (
                          <button
                            key={level}
                            type="button"
                            role="radio"
                            aria-checked={experience === level}
                            onClick={() => setExperience(level)}
                            className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full px-3.5 text-[11px] font-semibold transition-colors ${
                              experience === level
                                ? 'bg-white/15 text-[#FAFAFA]'
                                : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Days / Week & Goal Chips */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {WORKOUT_DAYS.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDaysPerWeek(d)}
                            className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                              daysPerWeek === d
                                ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                                : 'border-white/[0.08] bg-[#0C0C10] text-[#A1A1AA] hover:text-[#FAFAFA]'
                            }`}
                          >
                            {d}/wk
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {WORKOUT_GOALS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setWorkoutGoal(g)}
                            className={`min-h-[30px] cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-medium transition-colors ${
                              workoutGoal === g
                                ? 'border-white/30 bg-white/[0.08] text-[#FAFAFA]'
                                : 'border-white/[0.08] bg-[#0C0C10] text-[#A1A1AA] hover:text-[#FAFAFA]'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading || limitReached}
                    onClick={handleGenerateWorkoutSplit}
                    className="btn-crimson-shimmer flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Generate {daysPerWeek} {experience} {workoutGoal} Split
                    </span>
                  </button>
                </>
              )}
            </div>

            {/* Scrollable Chat Messages Area */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
              {messages.length === 0 ? (
                <div className="space-y-4 py-2">
                  <div className="lux-card rounded-2xl p-4">
                    <p className="text-sm font-semibold text-[#FAFAFA]">
                      {memberName
                        ? `Welcome back, ${memberName}!`
                        : coachMode === 'workout'
                          ? 'Structured Gym Workout Split Builder'
                          : 'Free Indian Gym Diet & Nutrition Coach'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {coachMode === 'workout' ? (
                        <>
                          Pick your <strong className="text-[#E4E4E7]">Experience</strong>,{' '}
                          <strong className="text-[#E4E4E7]">Days/Week</strong>, and{' '}
                          <strong className="text-[#E4E4E7]">Goal</strong> above to generate a complete day-by-day split with sets, reps, rest times, and beginner form cues.
                        </>
                      ) : (
                        <>
                          Choose <strong className="text-[#E4E4E7]">Veg</strong> or{' '}
                          <strong className="text-[#E4E4E7]">Non-Veg</strong> above, pick your goal, and tap{' '}
                          <strong className="text-[#E4E4E7]">Generate Full 7-Meal Diet Plan</strong> — or ask any question in English or Hinglish below.
                        </>
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
                      Try asking in Hinglish or English
                    </p>
                    <div className="mt-2 flex flex-col gap-2">
                      {visibleStarterPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={isLoading || limitReached}
                          onClick={() => void sendPrompt(prompt)}
                          className="flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0C0C10] px-3.5 py-2.5 text-left text-xs text-[#E4E4E7] transition-colors hover:border-[#E11D48]/40 hover:bg-[#121218] disabled:opacity-50"
                        >
                          <span>“{prompt}”</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) =>
                  msg.role === 'user' ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#E11D48] px-4 py-2.5 text-xs leading-relaxed text-white sm:text-sm">
                        {msg.text}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex justify-start">
                      <div className="lux-card w-full rounded-2xl p-4">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2 text-[11px] text-[#A1A1AA]">
                          {msg.mode === 'workout' ? (
                            <>
                              <span className="font-semibold text-[#FAFAFA]">
                                AI Workout Planner ·{' '}
                                <span className="text-[#FDA4AF]">
                                  {msg.experience ?? experience}
                                </span>
                              </span>
                              <span>
                                {msg.daysPerWeek ?? daysPerWeek}/wk ·{' '}
                                {msg.workoutGoal ?? workoutGoal}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="font-semibold text-[#FAFAFA]">
                                AI Diet Coach ·{' '}
                                <span
                                  className={
                                    msg.dietType === 'veg'
                                      ? 'text-emerald-400'
                                      : 'text-[#FDA4AF]'
                                  }
                                >
                                  {msg.dietType === 'veg' ? 'Strict Veg' : 'Non-Veg'}
                                </span>
                              </span>
                              <span>
                                {msg.goal} · {msg.style}
                              </span>
                            </>
                          )}
                        </div>

                        <FormattedCoachMessage text={msg.text} />

                        {/* Copy Plan + Subtle Book Free Trial Lead CTA */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                          <button
                            type="button"
                            onClick={() => void handleCopyPlan(msg)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/25"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                <span>
                                  {msg.mode === 'workout'
                                    ? 'Copied Workout Plan'
                                    : 'Copied Diet Plan'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#E11D48]" />
                                <span>
                                  {msg.mode === 'workout'
                                    ? 'Copy Workout Plan'
                                    : 'Copy Diet Plan'}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={handleBookTrialClick}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold text-[#E11D48] transition-colors hover:bg-[#E11D48]/10 hover:text-[#FDA4AF]"
                          >
                            <span>Book Free Trial at The Muscle Garage</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                )
              )}

              {isLoading && (
                <div className="lux-card flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs text-[#A1A1AA]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#E11D48]" />
                  <span>
                    {coachMode === 'workout'
                      ? `Building your ${daysPerWeek} ${experience.toLowerCase()} ${workoutGoal.toLowerCase()} workout split...`
                      : `Building your ${dietType === 'veg' ? 'strict vegetarian' : 'non-veg'} Indian gym plan...`}
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#E11D48]/40 bg-[#E11D48]/10 px-3.5 py-2.5 text-xs text-[#FDA4AF]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {limitReached && (
                <div className="lux-card rounded-2xl p-4 text-xs text-[#D4D4D8]">
                  <p className="font-semibold text-[#FAFAFA]">
                    Session Limit Reached ({MAX_SESSION_MESSAGES}/{MAX_SESSION_MESSAGES} messages)
                  </p>
                  <p className="mt-1 text-[#A1A1AA]">
                    Want a personalized body-composition check and hands-on coaching with Coach Vicky? Book a free trial session at The Muscle Garage.
                  </p>
                  <button
                    type="button"
                    onClick={handleBookTrialClick}
                    className="btn-crimson-shimmer mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white"
                  >
                    <span>Book Free Trial at The Muscle Garage</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={handleFormSubmit}
              className="shrink-0 border-t border-white/[0.07] bg-[#0C0C10]/90 p-3 backdrop-blur-md sm:p-4"
            >
              {prefillNotice && input.trim().length > 0 && !isLoading && (
                <p className="mb-2 text-[11px] font-medium text-[#FDA4AF]">
                  Your BMI &amp; protein macros are pre-filled below — adjust Veg/Non-Veg or Style above and tap Send.
                </p>
              )}
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  disabled={isLoading || limitReached}
                  maxLength={1000}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (prefillNotice) setPrefillNotice(false);
                  }}
                  placeholder={
                    limitReached
                      ? 'Session message limit reached'
                      : coachMode === 'workout'
                        ? 'Ask about splits, form, reps, or muscle groups...'
                        : 'Ask in English or Hinglish (e.g., ₹1500 budget veg diet...)'
                  }
                  className="min-h-[44px] flex-1 rounded-full border border-white/[0.08] bg-[#050507] px-4 py-2 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#E11D48] focus:outline-none disabled:opacity-50 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={isLoading || limitReached || !input.trim()}
                  aria-label="Send message"
                  className="btn-crimson-shimmer inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-[10px] text-[#71717A]">
                General fitness &amp; nutrition guidance only — consult a doctor for medical conditions or injuries.
              </p>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
