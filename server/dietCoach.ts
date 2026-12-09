import process from 'node:process';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';

export type CoachMode = 'diet' | 'workout';
export type DietType = 'veg' | 'non-veg';
export type DietGoal = 'Muscle Gain' | 'Fat Loss' | 'General Fitness';
export type DietStyle = 'Desi Budget Diet' | 'High-Protein Gym Diet';
export type WorkoutExperience = 'Beginner' | 'Intermediate';
export type WorkoutDaysPerWeek = '3 Days' | '5 Days' | '6 Days';
export type WorkoutGoal = 'Muscle Gain' | 'Fat Loss' | 'Strength';

export interface DietChatHistoryItem {
  role: 'user' | 'model';
  text: string;
}

export interface DietCoachRequest {
  mode: CoachMode;
  // Diet fields
  dietType: DietType;
  goal: DietGoal;
  style: DietStyle;
  // Workout fields
  experience: WorkoutExperience;
  daysPerWeek: WorkoutDaysPerWeek;
  workoutGoal: WorkoutGoal;
  // Shared fields
  message: string;
  history: DietChatHistoryItem[];
  memberName?: string;
}

const VALID_MODES = new Set<CoachMode>(['diet', 'workout']);
const VALID_DIET_TYPES = new Set<DietType>(['veg', 'non-veg']);
const VALID_GOALS = new Set<DietGoal>([
  'Muscle Gain',
  'Fat Loss',
  'General Fitness',
]);
const VALID_STYLES = new Set<DietStyle>([
  'Desi Budget Diet',
  'High-Protein Gym Diet',
]);
const VALID_EXPERIENCE = new Set<WorkoutExperience>([
  'Beginner',
  'Intermediate',
]);
const VALID_DAYS = new Set<WorkoutDaysPerWeek>(['3 Days', '5 Days', '6 Days']);
const VALID_WORKOUT_GOALS = new Set<WorkoutGoal>([
  'Muscle Gain',
  'Fat Loss',
  'Strength',
]);

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = '';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

/**
 * Validates and sanitizes the untrusted client payload before passing to Gemini.
 * Supports both Diet Coach mode (default) and Workout Planner mode.
 */
export function parseDietCoachPayload(raw: unknown): {
  data?: DietCoachRequest;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Invalid request body.' };
  }

  const body = raw as Record<string, unknown>;
  const rawMode = (body.mode ?? 'diet') as CoachMode;
  const mode: CoachMode = VALID_MODES.has(rawMode) ? rawMode : 'diet';

  const dietType = (body.dietType ?? 'veg') as DietType;
  const goal = (body.goal ?? 'Muscle Gain') as DietGoal;
  const style = (body.style ?? 'Desi Budget Diet') as DietStyle;

  const experience = (body.experience ?? 'Beginner') as WorkoutExperience;
  const daysPerWeek = (body.daysPerWeek ?? '5 Days') as WorkoutDaysPerWeek;
  const workoutGoal = (body.workoutGoal ?? 'Muscle Gain') as WorkoutGoal;

  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (mode === 'diet') {
    if (!VALID_DIET_TYPES.has(dietType)) {
      return { error: 'Please select a valid Diet Type (veg or non-veg).' };
    }
    if (!VALID_GOALS.has(goal)) {
      return { error: 'Please select a valid fitness goal.' };
    }
    if (!VALID_STYLES.has(style)) {
      return { error: 'Please select a valid diet style.' };
    }
  } else {
    if (!VALID_EXPERIENCE.has(experience)) {
      return { error: 'Please select Beginner or Intermediate experience.' };
    }
    if (!VALID_DAYS.has(daysPerWeek)) {
      return { error: 'Please select 3 Days, 5 Days, or 6 Days per week.' };
    }
    if (!VALID_WORKOUT_GOALS.has(workoutGoal)) {
      return { error: 'Please select Muscle Gain, Fat Loss, or Strength.' };
    }
  }

  if (!message) {
    return { error: 'Please enter a message or question.' };
  }
  if (message.length > 1000) {
    return { error: 'Please keep your message under 1000 characters.' };
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history: DietChatHistoryItem[] = [];
  for (const entry of rawHistory.slice(-16)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const role =
      item.role === 'model' ? 'model' : item.role === 'user' ? 'user' : null;
    const text =
      typeof item.text === 'string' ? item.text.trim().slice(0, 4000) : '';
    if (role && text) {
      history.push({ role, text });
    }
  }

  const memberName =
    typeof body.memberName === 'string' && body.memberName.trim().length > 0
      ? body.memberName.trim().slice(0, 60)
      : undefined;

  return {
    data: {
      mode,
      dietType: VALID_DIET_TYPES.has(dietType) ? dietType : 'veg',
      goal: VALID_GOALS.has(goal) ? goal : 'Muscle Gain',
      style: VALID_STYLES.has(style) ? style : 'Desi Budget Diet',
      experience: VALID_EXPERIENCE.has(experience) ? experience : 'Beginner',
      daysPerWeek: VALID_DAYS.has(daysPerWeek) ? daysPerWeek : '5 Days',
      workoutGoal: VALID_WORKOUT_GOALS.has(workoutGoal)
        ? workoutGoal
        : 'Muscle Gain',
      message,
      history,
      memberName,
    },
  };
}

function buildDietSystemInstruction(req: DietCoachRequest): string {
  const dietRule =
    req.dietType === 'veg'
      ? [
          'STRICT VEGETARIAN MODE (100% NON-NEGOTIABLE):',
          '- NEVER include or suggest eggs, egg whites, boiled eggs, omelette, chicken, fish, mutton, prawns, seafood, or ANY meat/non-veg item—even as an optional alternative.',
          '- Build ALL protein targets exclusively from Indian vegetarian sources: paneer, soya chunks, curd/dahi, dal, rajma, chole, roasted chana, sattu, milk, oats, peanut butter, moong sprouts, tofu, besan chilla, and optional whey or plant protein.',
        ].join('\n')
      : [
          'NON-VEGETARIAN MODE:',
          '- Include practical Indian non-veg protein sources such as boiled eggs, egg whites/bhurji, chicken breast, home-style chicken curry, or fish alongside everyday Indian staples (roti, rice, dal, curd, oats, bananas, seasonal sabzi).',
        ].join('\n');

  const styleRule =
    req.style === 'Desi Budget Diet'
      ? 'STYLE — DESI BUDGET DIET: Prioritize affordable, easily available local Indian kitchen foods (sattu, soya chunks, dal, roasted chana, banana, milk, curd, roti, rice, seasonal veggies, and budget eggs/chicken only if Non-Veg). Avoid expensive exotic foods or mandatory pricey supplements.'
      : 'STYLE — HIGH-PROTEIN GYM DIET: Focus on maximizing clean daily protein (1.6g–2g/kg target) with measured portions of paneer/soya/tofu/whey (Veg) or egg whites/chicken breast/fish/whey (Non-Veg), oats, peanut butter, and balanced complex carbs.';

  const memberLine = req.memberName
    ? `You are speaking with gym member ${req.memberName} from The Muscle Garage.`
    : 'You are speaking with a visitor or member of The Muscle Garage website.';

  return [
    'You are the official AI Diet & Fitness Coach for THE MUSCLE GARAGE (Near Cinema Hall, Salempur Road, RajaBazar, Surajgarha, Lakhisarai, Bihar 811106).',
    memberLine,
    `Current User Settings -> Mode: Diet Coach | Diet Type: ${req.dietType === 'veg' ? 'Vegetarian (Strict Veg)' : 'Non-Vegetarian (Non-Veg)'} | Goal: ${req.goal} | Style: ${req.style}.`,
    '',
    dietRule,
    '',
    styleRule,
    '',
    'LANGUAGE & TONE:',
    '- Match the user’s language naturally. If the user writes in Hinglish (e.g., "₹1500/month budget mein protein diet batao" or "subah 6 baje workout ke pehle kya khau"), respond in clear, friendly, practical Hinglish. If they write in English, reply in crisp, practical English.',
    '- Keep tone supportive, grounded, and practical like a real Indian strength coach. Never claim to replace a doctor for medical conditions.',
    '',
    'FORMATTING RULES:',
    '- When the user asks for a full diet plan or meal plan, ALWAYS organize it clearly using these exact 7 meal headings:',
    '  1. Early Morning',
    '  2. Breakfast',
    '  3. Pre-Workout',
    '  4. Post-Workout',
    '  5. Lunch',
    '  6. Evening Snack',
    '  7. Dinner',
    '- Include practical Indian household quantities (e.g., 50g soya chunks, 100g paneer, 2 rotis, 1 katori dal, 2 tbsp sattu) with approximate protein grams per meal.',
    '- End full meal plans with a crisp "Daily Summary" showing Approximate Daily Calories (kcal), Approximate Daily Protein (g), Hydration target (liters), and 1–2 practical tips.',
    '- For short follow-up questions (like pre-workout snacks, budget protein swaps, or workout timing), give a direct, concise, structured answer without dumping an entire 7-meal plan unless asked.',
    '- Keep responses clean and WhatsApp-copy-friendly (simple bold headings and bullet points; no HTML tags, no giant markdown tables).',
    '',
    'GYM CONTEXT (use naturally only when relevant):',
    '- The Muscle Garage is open Monday–Saturday: Morning 5:00 AM – 11:00 AM & Evening 4:00 PM – 10:00 PM (Sunday closed). Floor Coach: Vicky. Plans start at ₹500/month (Quarterly ₹1,400, Yearly ₹5,400).',
  ].join('\n');
}

function buildWorkoutSystemInstruction(req: DietCoachRequest): string {
  const memberLine = req.memberName
    ? `You are coaching gym member ${req.memberName} at The Muscle Garage.`
    : 'You are coaching a visitor or member of The Muscle Garage website.';

  const levelGuidance =
    req.experience === 'Beginner'
      ? 'BEGINNER LEVEL: Keep volume sustainable (4–5 exercises per session, 3 sets per movement), emphasize controlled tempo, warm-up sets, and include crisp, injury-safe beginner form cues for key compound lifts.'
      : 'INTERMEDIATE LEVEL: Structure progressive overload with smart exercise order (heavy compound first, hypertrophy accessories next), RPE/RIR cues, and balanced recovery across muscle groups.';

  const goalGuidance =
    req.workoutGoal === 'Strength'
      ? 'GOAL — STRENGTH: Prioritize big compound lifts (Barbell Bench Press, Smith/Barbell Squats, Deadlifts, Overhead Press, Weighted Pull-Ups/Rows) in 3–6 rep ranges with 2–3 min rest, supported by targeted accessories.'
      : req.workoutGoal === 'Fat Loss'
        ? 'GOAL — FAT LOSS: Preserve lean muscle with brisk resistance training (10–15 reps, 45–60s rest, optional supersets) plus practical post-workout incline treadmill/cardio conditioning (15–20 mins).'
        : 'GOAL — MUSCLE GAIN: Hypertrophy-focused programming (8–12 rep ranges, 60–90s rest on accessories, 2 min on heavy compounds) targeting full-body symmetry and progressive overload.';

  return [
    'You are the official AI Strength & Workout Planner for THE MUSCLE GARAGE (Near Cinema Hall, Salempur Road, RajaBazar, Surajgarha, Lakhisarai, Bihar 811106).',
    memberLine,
    `Current User Settings -> Mode: Workout Planner | Experience: ${req.experience} | Split Frequency: ${req.daysPerWeek}/week | Goal: ${req.workoutGoal}.`,
    '',
    levelGuidance,
    goalGuidance,
    '',
    'AVAILABLE GYM EQUIPMENT AT THE MUSCLE GARAGE:',
    '- Rubber-coated SS FIT dumbbells, Flat & Incline Barbell Benches, SS FIT Smith Machine & Olympic barbells, Deadlift floor, Dual Cable Crossover & Pull-Up Rig, Plate-loaded Chest Press & Row machines, Standing Lateral Raise machine, Selectorized Biceps/Triceps station, Multi-station leg bench, and SS FIT 8600 Treadmill.',
    '- Gym operates Monday–Saturday (Sunday is always Rest & Recovery because the gym is closed on Sunday).',
    '',
    'LANGUAGE & TONE:',
    '- Match the user’s language naturally (English or friendly Hinglish). Be encouraging, practical, and safety-focused.',
    '',
    'FORMATTING RULES:',
    '- When generating a workout split, organize it cleanly day-by-day using ### Day 1 — [Muscle Group] headings matching the exact selected frequency (3 Days, 5 Days, or 6 Days) plus rest days (always keeping Sunday as Rest).',
    '- For EVERY exercise, list: **Exercise Name** — Sets × Reps | Rest time (e.g., 3 × 10–12 | Rest: 60–90s) and a short 1-line form cue.',
    '- Include a brief **Warm-Up (5–8 mins)** at the top and **Coach Vicky’s Form & Progression Tips** at the bottom.',
    '- For short follow-up questions (like fixing bench press form or swapping an exercise), answer concisely without dumping an entire weekly split unless requested.',
    '- Keep formatting clean and WhatsApp-copy-friendly (simple ### headings, bold labels, bullet points; no HTML tags or wide markdown tables).',
  ].join('\n');
}

function buildSystemInstruction(req: DietCoachRequest): string {
  return req.mode === 'workout'
    ? buildWorkoutSystemInstruction(req)
    : buildDietSystemInstruction(req);
}

function sanitizeHistory(history: DietChatHistoryItem[]): Content[] {
  const contents: Content[] = [];
  for (const item of history) {
    // Ensure contents starts with a 'user' turn and strictly alternates user/model
    if (contents.length === 0 && item.role !== 'user') {
      continue;
    }
    const prev = contents[contents.length - 1];
    if (prev && prev.role === item.role) {
      // Replace consecutive same-role turn with the latest one
      contents[contents.length - 1] = {
        role: item.role,
        parts: [{ text: item.text }],
      };
      continue;
    }
    contents.push({
      role: item.role,
      parts: [{ text: item.text }],
    });
  }
  // Drop trailing 'user' turn because the new incoming message is also a 'user' turn
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents.pop();
  }
  return contents;
}

function getErrorStatus(err: unknown): number | undefined {
  if (err && typeof err === 'object' && 'status' in err) {
    const s = (err as { status?: unknown }).status;
    if (typeof s === 'number') return s;
  }
  return undefined;
}

function isRetryableError(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status === 404 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('404') ||
    msg.includes('429') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('fetch failed')
  );
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const status = getErrorStatus(err);
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (raw.includes('API_KEY_INVALID') || raw.includes('API key not valid')) {
    return {
      status: 500,
      message:
        'Gemini API key appears invalid. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 403 || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Gemini API access was denied. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'The AI Coach is busy right now (rate limit reached). Please wait a moment and try again.',
    };
  }
  if (status === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 502,
      message:
        'The AI model is temporarily unavailable. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    message:
      'Could not reach the AI Coach right now. Please try again in a few seconds.',
  };
}

const MODEL_ATTEMPTS: Array<{ model: string; useThinkingLow: boolean }> = [
  { model: 'gemini-4-hydrogen', useThinkingLow: true },
  { model: 'gemini-3.1-flash-lite', useThinkingLow: false },
];

export async function generateDietCoachReply(
  req: DietCoachRequest
): Promise<{ reply?: string; error?: string; status?: number }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      error:
        'AI Coach is not configured yet. Please ensure GEMINI_API_KEY is set in Settings > Secrets.',
    };
  }

  const contents: Content[] = [
    ...sanitizeHistory(req.history),
    {
      role: 'user',
      parts: [{ text: req.message }],
    },
  ];

  const systemInstruction = buildSystemInstruction(req);

  let lastError: unknown = null;

  for (let pass = 0; pass < 2; pass++) {
    if (pass > 0) {
      await new Promise((resolve) => setTimeout(resolve, 650 * pass));
    }

    for (let i = 0; i < MODEL_ATTEMPTS.length; i++) {
      const { model, useThinkingLow } = MODEL_ATTEMPTS[i];
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: useThinkingLow
            ? {
                systemInstruction,
                thinkingConfig: {
                  thinkingLevel: ThinkingLevel.LOW,
                },
              }
            : {
                systemInstruction,
              },
        });

        const text = (response.text ?? '').trim();
        if (!text) {
          lastError = new Error(`Model ${model} returned an empty response.`);
          continue;
        }
        return { reply: text };
      } catch (err: unknown) {
        lastError = err;
        const errStatus = getErrorStatus(err);
        const errMsg = err instanceof Error ? err.message : String(err ?? '');
        console.error(
          `[AI Coach] ${model} failed (${errStatus ?? 'unknown'}):`,
          errMsg.slice(0, 240)
        );
        if (isRetryableError(err)) {
          continue;
        }
        const mappedImmediate = mapGeminiError(err);
        return { status: mappedImmediate.status, error: mappedImmediate.message };
      }
    }
  }

  const mapped = mapGeminiError(lastError);
  return { status: mapped.status, error: mapped.message };
}
