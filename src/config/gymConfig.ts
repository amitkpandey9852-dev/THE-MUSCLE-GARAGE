/**
 * ============================================================================
 * THE MUSCLE GARAGE — CENTRAL GYM CONFIGURATION
 * ============================================================================
 * Edit this single file to update ALL text, prices, timings, facilities,
 * schedule slots, trainer details, gallery photos, reviews, and enquiry
 * settings across the entire website.
 *
 * Guidelines for future edits:
 * - Prices are stored as numbers in INR (₹) so formatting stays consistent.
 * - Items marked `isPlaceholder: true` render as clearly labeled editable
 *   slots. Replace the text/image and set `isPlaceholder: false` once you
 *   have real details or real gym photos.
 * - To enable free email notifications alongside WhatsApp, paste your free
 *   Web3Forms or Formspree endpoint into `enquiry.webhookEndpoint`.
 * ============================================================================
 */

export interface TimingWindow {
  id: 'morning' | 'evening';
  label: string;
  hours: string;
  shortHours: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  durationLabel: string;
  priceInr: number;
  /** Clearly highlights the primary recommended commitment without inventing discounts. */
  featured?: boolean;
  /** Straightforward, factual summary strictly grounded in confirmed gym details. */
  summary: string;
  includes: string[];
}

export interface FacilityPhoto {
  url: string;
  alt: string;
  /** Optional object-position alignment (e.g., 'top' to keep framing centered on equipment). */
  objectPosition?: 'center' | 'top';
}

export interface FacilityItem {
  id: string;
  index: string;
  title: string;
  description: string;
  /** Optional photo path (e.g. "/src/assets/images/..." or "/assets/aistudio/..."). */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional array of multiple real photos for an interactive facility photo switcher. */
  images?: FacilityPhoto[];
  /** Indicates whether the image is a sample dark gym backdrop to swap with a real photo later. */
  isSampleVisual?: boolean;
  /** Set to false once you replace placeholder text with a confirmed facility. */
  isPlaceholder?: boolean;
  placeholderHint?: string;
}

export interface ScheduleSlot {
  id: string;
  session: 'morning' | 'evening';
  timeRange: string;
  title: string;
  details: string;
  isPlaceholder?: boolean;
}

export interface TrainerProfile {
  id: string;
  name: string;
  role: string;
  photoUrl?: string;
  photoPlaceholderNote: string;
  specialtiesPlaceholder: string;
  certificationsPlaceholder: string;
  experienceNote: string;
  isPlaceholderProfile?: boolean;
}

export interface ReviewItem {
  id: string;
  reviewerName: string;
  memberContext: string;
  quote: string;
  isPlaceholder: boolean;
}

export interface GallerySlot {
  id: string;
  label: string;
  caption: string;
  imageUrl?: string;
  objectPosition?: 'center' | 'top';
  isPlaceholder: boolean;
}

export interface GymConfig {
  identity: {
    /**
     * Displayed in the navigation bar, hero headline, and footer.
     * Note: Change to "TEH MUSCLE GARAGE" here if you prefer the original spelling.
     */
    name: string;
    shortLocation: string;
    fullAddress: string;
    city: string;
    state: string;
    postalCode: string;
    tagline: string;
    heroDescription: string;
    heroImageUrl: string;
    heroImageAlt: string;
    logoUrl: string;
    logoAlt: string;
  };
  contact: {
    /** Exact Google Maps place name for the gym. */
    placeName: string;
    /** 10-digit Indian phone number shown to visitors. */
    phoneDisplay: string;
    /** International E.164 format for `tel:` links. */
    phoneHref: string;
    /** Digits-only country code + number for `https://wa.me/...` links. */
    whatsappNumber: string;
    /** Default greeting when tapping general WhatsApp buttons. */
    whatsappDefaultMessage: string;
    /** Official Instagram profile URL. */
    instagramUrl: string;
    /** Search query used for map metadata. */
    mapQuery: string;
    /** Exact GPS coordinates of the gym. */
    coordinates: {
      lat: number;
      lng: number;
    };
    /** Free Google Maps iframe embed URL (no API key required). */
    googleMapsEmbedUrl: string;
    /** Direct Google Maps pin & directions link. */
    googleMapsDirectionsUrl: string;
    /** Operating days note. */
    daysOpenNote: string;
  };
  timings: TimingWindow[];
  pricing: {
    currencySymbol: string;
    admissionFeeInr: number;
    admissionFeeNote: string;
    plans: MembershipPlan[];
  };
  facilities: FacilityItem[];
  schedule: ScheduleSlot[];
  trainers: TrainerProfile[];
  reviews: {
    sectionNote: string;
    items: ReviewItem[];
  };
  gallery: {
    sectionNote: string;
    items: GallerySlot[];
  };
  enquiry: {
    /** Preferred time options presented in the Free Trial form dropdown. */
    preferredTimeOptions: string[];
    /**
     * OPTIONAL FREE EMAIL DELIVERY:
     * By default, submitting the Free Trial form validates inputs and opens a
     * pre-filled WhatsApp message to 9123276303 (100% free, zero setup).
     *
     * To ALSO receive enquiries by email for free:
     * 1. Create a free form at https://formspree.io or https://web3forms.com
     * 2. Paste your endpoint URL below (e.g., "https://formspree.io/f/yourid").
     */
    webhookEndpoint: string;
  };
  navigation: Array<{
    label: string;
    href: string;
  }>;
  portal: {
    /**
     * Admin Panel 6-digit PIN (default: "432198").
     * Update this value to change your Admin Login PIN.
     */
    adminPin: string;
    /** Prefix for auto-generated member IDs (e.g., "TMG" -> TMG-101, TMG-104). */
    memberIdPrefix: string;
    /** Default trainer assigned when adding a new member. */
    defaultTrainer: string;
    /**
     * Controls whether newly submitted member reviews publish immediately (false)
     * or wait in the Admin Panel approval queue first (true).
     * Can also be toggled live inside the Admin Panel.
     */
    requireReviewApproval: boolean;
    /** Demo credentials shown on the Member Login modal for instant testing. */
    demoLoginHint: {
      memberId: string;
      pin: string;
    };
    /** Default 7-day weekly workout split assigned to new members. */
    defaultWorkoutSplit: Array<{
      day: string;
      focus: string;
      notes: string;
    }>;
    /**
     * SUPABASE CLOUD SYNC:
     * Leave url & anonKey blank to use localStorage only.
     * Supports both Supabase Publishable Keys (sb_publishable_...) and legacy anon JWT keys.
     */
    supabase: {
      url: string;
      anonKey: string;
      membersTable: string;
      enquiriesTable: string;
      reviewsTable: string;
      leaderboardTable: string;
    };
  };
}

export const gymConfig: GymConfig = {
  identity: {
    name: 'THE MUSCLE GARAGE',
    shortLocation: 'RajaBazar, Surajgarha · Lakhisarai',
    fullAddress:
      'Near Cinema Hall, Salempur Road, RajaBazar, Surajgarha, Lakhisarai, Bihar 811106',
    city: 'Lakhisarai',
    state: 'Bihar',
    postalCode: '811106',
    tagline: 'Train Hard in Surajgarha. Simple Plans, Zero Excuses.',
    heroDescription:
      'Local strength and cardio gym near Cinema Hall, Salempur Road, RajaBazar, Surajgarha (811106). Straightforward pricing starting at ₹500/month, morning and evening hours, and hands-on floor guidance.',
    heroImageUrl: '/assets/aistudio/muscle_garage_logo.webp',
    heroImageAlt: 'The Muscle Garage Gym official emblem logo',
    logoUrl: '/assets/aistudio/muscle_garage_logo.webp',
    logoAlt: 'The Muscle Garage Gym Surajgarha Logo',
  },

  contact: {
    placeName: 'The Muscle Garage Gym',
    phoneDisplay: '9123276303',
    phoneHref: 'tel:+919123276303',
    whatsappNumber: '919123276303',
    whatsappDefaultMessage:
      'Hi The Muscle Garage, I saw your website and would like to know more about joining or booking a free trial.',
    instagramUrl: 'https://www.instagram.com/the_musclegarage_gym03/',
    mapQuery:
      'The Muscle Garage Gym, Near Cinema Hall, Salempur Road, RajaBazar, Surajgarha, Lakhisarai, Bihar 811106',
    coordinates: {
      lat: 25.2483398,
      lng: 86.2256767,
    },
    googleMapsEmbedUrl:
      'https://www.google.com/maps?output=embed&q=25.2483398,86.2256767',
    googleMapsDirectionsUrl: 'https://maps.app.goo.gl/VjskyreviFfWFSFb9',
    daysOpenNote: 'Open Monday – Saturday (Sunday closed)',
  },

  timings: [
    {
      id: 'morning',
      label: 'Morning Session',
      hours: '5:00 AM – 11:00 AM',
      shortHours: '5 AM – 11 AM',
    },
    {
      id: 'evening',
      label: 'Evening Session',
      hours: '4:00 PM – 10:00 PM',
      shortHours: '4 PM – 10 PM',
    },
  ],

  pricing: {
    currencySymbol: '₹',
    admissionFeeInr: 100,
    admissionFeeNote: 'One-time ₹100 admission fee applies for new members.',
    plans: [
      {
        id: 'monthly',
        name: 'Monthly',
        durationLabel: 'Per month',
        priceInr: 500,
        summary: 'Flexible month-to-month access with no long-term lock-in.',
        includes: [
          'Full access to Weights & Cardio zones',
          'Morning (5 AM – 11 AM) or Evening (4 PM – 10 PM)',
          'One-time ₹100 admission fee for new joiners',
        ],
      },
      {
        id: 'quarterly',
        name: 'Quarterly',
        durationLabel: '3 months',
        priceInr: 1400,
        featured: true,
        summary: 'Three consecutive months of training at ₹1,400 total.',
        includes: [
          'Full access to Weights & Cardio zones',
          'Morning (5 AM – 11 AM) or Evening (4 PM – 10 PM)',
          'One-time ₹100 admission fee for new joiners',
        ],
      },
      {
        id: 'yearly',
        name: 'Yearly',
        durationLabel: '12 months',
        priceInr: 5400,
        summary: 'Full-year membership at ₹5,400 for consistent year-round training.',
        includes: [
          'Full access to Weights & Cardio zones',
          'Morning (5 AM – 11 AM) or Evening (4 PM – 10 PM)',
          'One-time ₹100 admission fee for new joiners',
        ],
      },
    ],
  },

  facilities: [
    {
      id: 'weights',
      index: '01',
      title: 'Weights & Strength Floor',
      description:
        'Free weights and strength training space built for muscle building, progressive overload, and daily resistance workouts.',
      imageUrl:
        '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__46691553.webp',
      imageAlt:
        'Full rack of rubber-coated SS FIT dumbbells on the Weights & Strength floor at The Muscle Garage',
      images: [
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__46691553.webp',
          alt: 'Full two-tier rack of SS FIT dumbbells at The Muscle Garage',
          objectPosition: 'top',
        },
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__6_611e4796.webp',
          alt: 'SS FIT Smith machine and barbell rack at The Muscle Garage',
          objectPosition: 'center',
        },
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__11_5fb15ff0.webp',
          alt: 'Plate-loaded SS FIT strength machine at The Muscle Garage',
          objectPosition: 'center',
        },
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__10_fa066a1e.webp',
          alt: 'Multi-station strength equipment at The Muscle Garage',
          objectPosition: 'center',
        },
      ],
      isSampleVisual: false,
      isPlaceholder: false,
    },
    {
      id: 'cardio',
      index: '02',
      title: 'Cardio Zone',
      description:
        'Dedicated cardio section for warm-ups, endurance work, stamina building, and fat-loss conditioning.',
      imageUrl: '/assets/aistudio/IMG-20260112-WA0005.jpg_6dd4fe32.jpeg',
      imageAlt: 'Training floor and conditioning area inside The Muscle Garage',
      images: [
        {
          url: '/assets/aistudio/IMG-20260112-WA0005.jpg_6dd4fe32.jpeg',
          alt: 'Interior view of The Muscle Garage training floor and conditioning zone',
          objectPosition: 'center',
        },
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__11_-_Copy_5fb15ff0.webp',
          alt: 'Equipment station inside The Muscle Garage',
          objectPosition: 'center',
        },
        {
          url: '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__6_611e4796.webp',
          alt: 'Training rack and workout floor at The Muscle Garage',
          objectPosition: 'center',
        },
      ],
      isSampleVisual: false,
      isPlaceholder: false,
    },
  ],

  schedule: [
    {
      id: 'morning-open',
      session: 'morning',
      timeRange: '5:00 AM – 11:00 AM',
      title: 'Open Gym — Weights & Cardio',
      details: 'Morning operating hours for all members and free trial visitors.',
      isPlaceholder: false,
    },
    {
      id: 'evening-open',
      session: 'evening',
      timeRange: '4:00 PM – 10:00 PM',
      title: 'Open Gym — Weights & Cardio',
      details: 'Evening operating hours for all members and free trial visitors.',
      isPlaceholder: false,
    },
  ],

  trainers: [
    {
      id: 'vicky',
      name: 'Vicky',
      role: 'Gym Trainer',
      photoUrl: '/assets/aistudio/trainer_vicky.jpg',
      photoPlaceholderNote:
        'Photo Placeholder — Add Vicky’s portrait URL in gymConfig.ts',
      specialtiesPlaceholder:
        'Strength & Hypertrophy, Weight Loss & Conditioning, Beginner Form Correction',
      certificationsPlaceholder:
        'Floor Coach & Strength Trainer at The Muscle Garage',
      experienceNote:
        'Available at The Muscle Garage during gym hours. Message on WhatsApp to schedule your free trial session.',
      isPlaceholderProfile: false,
    },
  ],

  reviews: {
    sectionNote: 'Real feedback from local members at The Muscle Garage.',
    items: [],
  },

  gallery: {
    sectionNote:
      'Real photos from inside The Muscle Garage in RajaBazar, Surajgarha. Tap any photo to view full size.',
    items: [
      {
        id: 'gallery-cable-crossover',
        label: 'Cable & Pull-Up Rig',
        caption: 'SS FIT dual cable crossover & overhead pull-up station',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__13_d4463423.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-bench-press',
        label: 'Bench Press Zone',
        caption: 'Flat & incline barbell bench stations with full wall mirrors',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__4_ef6adcfa.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-chest-press',
        label: 'Chest Press & Cardio',
        caption: 'Plate-loaded chest press machine beside the SS FIT 8600 treadmill',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__3_50031405.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-arm-curl',
        label: 'Biceps & Triceps Station',
        caption: 'Selectorized arm curl / triceps extension machine',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__2_bc6d65db.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-lateral-machine',
        label: 'Shoulder & Lateral Machine',
        caption: 'SS FIT dual-dial standing lateral raise & shoulder station',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__12_38c60b75.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-dumbbells',
        label: 'Free Weights Rack',
        caption: 'Two-tier rack of rubber-coated SS FIT dumbbells',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__46691553.webp',
        objectPosition: 'top',
        isPlaceholder: false,
      },
      {
        id: 'gallery-smith-machine',
        label: 'Smith Machine',
        caption: 'SS FIT Smith machine and Olympic barbell rack',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__6_611e4796.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-deadlift-floor',
        label: 'Deadlift & Mirror Floor',
        caption: 'Heavy-duty deadlift mat, barbell bench, and full training hall',
        imageUrl: '/assets/aistudio/IMG-20260112-WA0005.jpg_6dd4fe32.jpeg',
        isPlaceholder: false,
      },
      {
        id: 'gallery-plate-row',
        label: 'Plate-Loaded Row / Press',
        caption: 'Heavy-duty SS FIT plate-loaded upper-body machine',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__11_-_Copy_5fb15ff0.webp',
        isPlaceholder: false,
      },
      {
        id: 'gallery-multi-bench',
        label: 'Multi-Station Bench',
        caption: 'Dedicated multi-station strength and leg training bench',
        imageUrl:
          '/assets/aistudio/Join_now___gymmotivation___motivation___buildings_WEBP__10_fa066a1e.webp',
        isPlaceholder: false,
      },
    ],
  },

  enquiry: {
    preferredTimeOptions: [
      'Morning (5:00 AM – 8:00 AM)',
      'Late Morning (8:00 AM – 11:00 AM)',
      'Early Evening (4:00 PM – 7:00 PM)',
      'Late Evening (7:00 PM – 10:00 PM)',
    ],
    webhookEndpoint: '',
  },

  navigation: [
    { label: 'Facilities', href: '#facilities' },
    { label: 'Plans', href: '#plans' },
    { label: 'Schedule', href: '#schedule' },
    { label: 'Trainers', href: '#trainers' },
    { label: 'Leaderboard', href: '#leaderboard' },
    { label: 'Contact', href: '#contact' },
  ],

  portal: {
    adminPin: '432198',
    memberIdPrefix: 'TMG',
    defaultTrainer: 'Vicky',
    requireReviewApproval: false,
    demoLoginHint: {
      memberId: 'TMG-101',
      pin: '0001',
    },
    defaultWorkoutSplit: [
      { day: 'Monday', focus: 'Chest & Triceps', notes: 'Barbell bench, incline press, cable pushdowns' },
      { day: 'Tuesday', focus: 'Back & Biceps', notes: 'Pull-ups, seated rows, preacher curls' },
      { day: 'Wednesday', focus: 'Legs & Core', notes: 'Smith squats, leg extensions, planks' },
      { day: 'Thursday', focus: 'Shoulders & Traps', notes: 'Overhead press, lateral machine, shrugs' },
      { day: 'Friday', focus: 'Arms & Conditioning', notes: 'Superset biceps/triceps + 15 min cardio' },
      { day: 'Saturday', focus: 'Full Body / Weak Points', notes: 'Deadlifts, cable work, mobility' },
      { day: 'Sunday', focus: 'Rest & Recovery', notes: 'Gym closed — walk, stretch & hydrate' },
    ],
    supabase: {
      url: 'https://rpydehisfbkfpuydwcek.supabase.co',
      anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJweWRlaGlzZmJrZnB1eWR3Y2VrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3NTIzOTQsImV4cCI6MjExMjMyODM5NH0.HyNidkf3y75lgStHEBJawlCf588iHpAFb2YpHecns80',
      membersTable: 'gym_members',
      enquiriesTable: 'gym_enquiries',
      reviewsTable: 'gym_reviews',
      leaderboardTable: 'gym_leaderboard',
    },
  },
};
