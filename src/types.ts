export type SubscriptionPlan = 'free' | 'pro';

export interface UserProfile {
  id: string;
  email: string;
  subscription: SubscriptionPlan;
  scansRemaining: number;
}

export type ScanType = 'face' | 'body' | 'style' | 'photography';

export interface RecommendedProduct {
  name: string;
  category: string;
  tier: string;
  priceRange: string;
  whyRecommended: string;
  searchQuery: string;
}

export interface BaseReport {
  id: string;
  type: ScanType;
  createdAt: string;
  imageUrl?: string;
  score: number; // overall calculated score
  guidanceOnly?: boolean;
  recommendedProducts?: RecommendedProduct[];
}

export interface SkincareStep {
  name: string;
  productType: string;
  frequency: string;
  purpose: string;
}

export interface SkincareRoutine {
  morning: SkincareStep[];
  evening: SkincareStep[];
}

export interface FaceReport extends BaseReport {
  overallScore: number;
  facialHarmony: number;
  glowUpPotential: number;
  confidenceScore: number;
  socialMediaScore: number;
  metrics: {
    symmetry: string;
    skinTexture: string;
    acneLevel: string;
    canthalTilt: string;
    jawlineSharpness: string;
    facialThirds: string;
    smileAesthetics: string;
    estimatedAge: string;
    noseHarmony: string;
  };
  recommendations: {
    skincare: SkincareRoutine;
    grooming: {
      hairstyle: string;
      beardStyle: string;
      eyebrowGrooming: string;
    };
    lifestyle: {
      hydration: string;
      sleepSchedule: string;
      dietFixes: string;
      facialFatTips: string;
    };
    underEightSaves?: {
      dermatologyAdvice: string;
      homemadeRemedies: string;
      affordableProducts: string[];
      premiumProducts: string[];
    };
  };
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string;
  coachTip: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: WorkoutExercise[];
}

export interface BodyReport extends BaseReport {
  bodyFatPct: number;
  vTaperPotential: string;
  postureScore: string;
  aestheticPhysiqueScore: number;
  gymLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';
  workoutPlan: {
    gymSplit: WorkoutDay[];
    homeAlternative: WorkoutDay[];
  };
  nutrition: {
    dailyCalories: number;
    proteinGrams: number;
    carbGrams: number;
    fatGrams: number;
    bulkingOrCuttingAdvice: string;
    hydrationTarget: string;
  };
  roadmap: {
    timelineWeeks: number;
    keyMilestones: string[];
    motivationMessage: string;
  };
}

export interface Outfit {
  styleName: string;
  description: string;
  keyItems: string[];
  vibe: string;
  layeringTip: string;
}

export interface StyleReport extends BaseReport {
  faceShape: string;
  bodyType: string;
  skinTonePalette: string[];
  aestheticType: string;
  wardrobeUpgrades: Outfit[];
  accessories: string[];
  hairstylesRecommended: string[];
  shoesAndFootwear: string[];
  styleBoardTheme: string;
}

export interface PhotographyReport extends BaseReport {
  overallAesthetics: number;
  lightingAnalysis: string;
  cameraAnglesFeedback: string;
  posingCoaching: string[];
  instagramFeedScore: number;
  datingAppOptimizations: string[];
  viralContentIdeas: {
    hook: string;
    format: string;
    caption: string;
  }[];
}

export type ScanResult = FaceReport | BodyReport | StyleReport | PhotographyReport;

export interface DailyHabit {
  id: string;
  name: string;
  category: 'skincare' | 'workout' | 'hydration' | 'grooming' | 'confidence';
  completed: boolean;
  streak: number;
}

export type CoachType = 'looksmax' | 'fitness' | 'fashion' | 'skincare' | 'motivation';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
}
