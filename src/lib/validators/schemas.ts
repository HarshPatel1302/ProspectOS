import { z } from "zod";

export const searchPlanSchema = z.object({
  target_personas: z.array(z.string()),
  locations: z.array(z.string()),
  keywords: z.array(z.string()),
  negative_keywords: z.array(z.string()),
  sources: z.array(z.string()),
  course_focus: z.array(z.string()),
  lead_count: z.number().int().min(1).max(500),
  required_fields: z.array(z.string()),
  intent_signals_to_detect: z.array(z.string()),
  search_queries: z.array(z.string()),
});

export const leadScoreSchema = z.object({
  score: z.number().min(1).max(10),
  tier: z.enum(["hot", "warm", "cold"]),
  one_line_reason: z.string(),
  best_course_match: z.string(),
  signals: z.array(
    z.object({
      label: z.string(),
      evidence: z.string(),
      confidence: z.number().min(0).max(1),
    })
  ),
  breakdown: z.object({
    course_fit: z.number().min(0).max(30),
    buying_intent: z.number().min(0).max(25),
    contactability: z.number().min(0).max(15),
    location_fit: z.number().min(0).max(10),
    budget_signal: z.number().min(0).max(10),
    source_confidence: z.number().min(0).max(10),
  }),
  recommended_next_action: z.string(),
});

export const outreachVariantSchema = z.object({
  variantNumber: z.number(),
  subject: z.string().optional(),
  body: z.string(),
});

export const outreachResponseSchema = z.object({
  emails: z.array(outreachVariantSchema).min(1),
  whatsapp: z.array(outreachVariantSchema).min(1),
  linkedin: z.array(outreachVariantSchema).min(1),
  followUpEmails: z.array(outreachVariantSchema),
  followUpWhatsapp: z.array(outreachVariantSchema),
});

export const callScriptSchema = z.object({
  opening: z.string(),
  qualificationQuestions: z.array(z.string()),
  objectionHandling: z.record(z.string()),
  courseRecommendation: z.string(),
  closingLine: z.string(),
  followUpNote: z.string(),
});

export const searchPlanRequestSchema = z.object({
  prompt: z.string().min(5),
  settings: z
    .object({
      location: z.string().optional(),
      leadCount: z.number().optional(),
      courseTarget: z.string().optional(),
      source: z.string().optional(),
      requireEmail: z.boolean().optional(),
      requirePhone: z.boolean().optional(),
      minimumScore: z.number().optional(),
    })
    .optional(),
});

export const searchRunRequestSchema = z.object({
  prompt: z.string(),
  searchPlan: searchPlanSchema,
  settings: searchPlanRequestSchema.shape.settings.optional(),
  leadListName: z.string().optional(),
});

export const leadUpdateSchema = z.object({
  notes: z.string().optional(),
  callNotes: z.string().optional(),
  remarks: z.string().optional(),
  pipelineStage: z.string().optional(),
  nextFollowUpAt: z.string().optional().nullable(),
  doNotContact: z.boolean().optional(),
  unsubscribed: z.boolean().optional(),
});

export const suppressionSchema = z.object({
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  linkedinUrl: z.string().url().optional().nullable(),
  reason: z.string().min(1),
});

export const manualLeadSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  qualification: z.string().optional().nullable(),
  studentType: z.string().optional().nullable(),
  courseInterest: z.string().optional().nullable(),
  source: z.string().default("manual"),
  notes: z.string().optional().nullable(),
  whatTheyAreLookingFor: z.string().optional().nullable(),
});

export type ManualLeadInput = z.infer<typeof manualLeadSchema>;

export type SearchPlanInput = z.infer<typeof searchPlanSchema>;
export type LeadScoreInput = z.infer<typeof leadScoreSchema>;
