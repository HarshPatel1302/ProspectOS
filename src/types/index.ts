import type { PipelineStage } from "@prisma/client";

export interface SearchPlan {
  target_personas: string[];
  locations: string[];
  keywords: string[];
  negative_keywords: string[];
  sources: string[];
  course_focus: string[];
  lead_count: number;
  required_fields: string[];
  intent_signals_to_detect: string[];
  search_queries: string[];
}

export interface RawLead {
  name: string;
  title?: string | null;
  company?: string | null;
  college?: string | null;
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  website?: string | null;
  industry?: string | null;
  educationStream?: string | null;
  currentStatus?: string | null;
  whatTheyAreLookingFor?: string | null;
  location?: string | null;
  source: string;
  sourceUrl?: string | null;
  sourceEvidenceText?: string | null;
  buyingIntentSignals?: IntentSignal[];
}

export interface EnrichedLead extends RawLead {
  emailStatus?: "Unknown" | "Verified" | "Unverified" | "Invalid" | "Missing";
  phoneStatus?: "Unknown" | "Verified" | "Unverified" | "Invalid" | "Missing";
  dataConfidence: number;
}

export interface IntentSignal {
  label: string;
  evidence: string;
  confidence: number;
  type?: string;
  sourceUrl?: string | null;
}

export interface LeadScoreResult {
  score: number;
  tier: "hot" | "warm" | "cold";
  one_line_reason: string;
  best_course_match: string;
  signals: IntentSignal[];
  breakdown: {
    course_fit: number;
    buying_intent: number;
    contactability: number;
    location_fit: number;
    budget_signal: number;
    source_confidence: number;
  };
  recommended_next_action: string;
}

export interface OutreachVariant {
  variantNumber: number;
  subject?: string;
  body: string;
}

export interface OutreachVariants {
  emails: OutreachVariant[];
  whatsapp: OutreachVariant[];
  linkedin: OutreachVariant[];
  followUpEmails: OutreachVariant[];
  followUpWhatsapp: OutreachVariant[];
}

export interface CallScript {
  opening: string;
  qualificationQuestions: string[];
  objectionHandling: Record<string, string>;
  courseRecommendation: string;
  closingLine: string;
  followUpNote: string;
}

export interface SearchSettings {
  location?: string;
  leadCount?: number;
  courseTarget?: string;
  source?: string;
  requireEmail?: boolean;
  requirePhone?: boolean;
  minimumScore?: number;
}

export interface LeadFilters {
  scoreTier?: "hot" | "warm" | "cold";
  hasEmail?: boolean;
  hasPhone?: boolean;
  location?: string;
  city?: string;
  state?: string;
  courseInterest?: string;
  pipelineStage?: PipelineStage;
  source?: string;
  followUpDue?: boolean;
  excludeDnc?: boolean;
  search?: string;
  leadListId?: string;
}

export type LeadSortField =
  | "aiScore"
  | "name"
  | "location"
  | "createdAt"
  | "nextFollowUpAt";

export interface ApiError {
  error: string;
  details?: unknown;
}
