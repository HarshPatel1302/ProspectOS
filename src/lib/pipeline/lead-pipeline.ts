import { prisma } from "@/lib/db/prisma";
import { COURSE_CATALOG } from "@/lib/constants";
import {
  ClaudeAIProvider,
  createFallbackScore,
} from "@/lib/providers/claude-ai-provider";
import { MockLeadProvider, PassThroughEnrichmentProvider } from "@/lib/providers/mock-lead-provider";
import type { LeadSourceProvider } from "@/lib/providers/types";
import type { EnrichedLead, LeadScoreResult, SearchPlan } from "@/types";
import { dedupeAgainstExisting, dedupeLeads } from "./dedupe";
import { isSuppressed } from "./suppression";
import { PipelineStage, ProviderName } from "@prisma/client";

function resolveLeadSourceProvider(source?: string): LeadSourceProvider {
  switch (source) {
    case "apify":
    case "phantombuster":
    case "apollo":
      // Phase 2 providers fall back to mock in Phase 1 if not configured
      return new MockLeadProvider();
    default:
      return new MockLeadProvider();
  }
}

async function resolveCourseMatch(courseName: string) {
  const course = await prisma.course.findFirst({
    where: { name: { contains: courseName.split("/")[0].trim(), mode: "insensitive" } },
  });
  if (course) return course;

  return prisma.course.findFirst({ where: { active: true } });
}

export async function runLeadPipeline(options: {
  leadListId: string;
  searchPlan: SearchPlan;
  source?: string;
  skipScoring?: boolean;
}) {
  const { leadListId, searchPlan, source = "mock" } = options;
  const leadSource = resolveLeadSourceProvider(source);
  const enrichment = new PassThroughEnrichmentProvider();
  const claude = new ClaudeAIProvider();

  await prisma.providerRun.create({
    data: {
      provider: ProviderName.mock,
      inputJson: searchPlan as object,
      status: "running",
    },
  });

  const rawLeads = await leadSource.runSearch(searchPlan);
  const enriched = await Promise.all(rawLeads.map((lead) => enrichment.enrich(lead)));

  const existingLeads = await prisma.lead.findMany({
    select: { email: true, phone: true, linkedinUrl: true, name: true, location: true },
  });

  const deduped = dedupeLeads(
    dedupeAgainstExisting(enriched, existingLeads)
  );

  const courses = await prisma.course.findMany({ where: { active: true } });
  const createdLeadIds: string[] = [];

  for (const lead of deduped) {
    let scoreResult: LeadScoreResult;
    try {
      if (claude.isConfigured() && !options.skipScoring) {
        scoreResult = await claude.score(lead, courses);
      } else {
        scoreResult = createFallbackScore(lead);
      }
    } catch {
      scoreResult = createFallbackScore(lead);
    }

    const matchedCourse = await resolveCourseMatch(scoreResult.best_course_match);

    const created = await prisma.lead.create({
      data: {
        leadListId,
        name: lead.name,
        title: lead.title,
        company: lead.company,
        college: lead.college,
        email: lead.email,
        emailStatus: lead.email ? "Unverified" : "Missing",
        phone: lead.phone,
        phoneStatus: lead.phone ? "Unverified" : "Missing",
        linkedinUrl: lead.linkedinUrl,
        twitterUrl: lead.twitterUrl,
        website: lead.website,
        industry: lead.industry,
        educationStream: lead.educationStream,
        currentStatus: lead.currentStatus,
        whatTheyAreLookingFor: lead.whatTheyAreLookingFor,
        location: lead.location,
        source: lead.source,
        sourceUrl: lead.sourceUrl,
        sourceEvidenceText: lead.sourceEvidenceText,
        dataConfidence: lead.dataConfidence,
        courseMatchId: matchedCourse?.id,
        aiScore: scoreResult.score,
        aiScoreReason: scoreResult.one_line_reason,
        scoreBreakdownJson: scoreResult.breakdown as object,
        buyingIntentSignalsJson: scoreResult.signals as object[],
        pipelineStage:
          scoreResult.tier === "hot"
            ? PipelineStage.Scored
            : PipelineStage.Enriched,
        nextFollowUpAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
    });

    createdLeadIds.push(created.id);

    if (scoreResult.signals?.length) {
      await prisma.leadSignal.createMany({
        data: scoreResult.signals.map((signal) => ({
          leadId: created.id,
          type: "intent",
          label: signal.label,
          evidence: signal.evidence,
          confidence: signal.confidence,
          sourceUrl: lead.sourceUrl,
        })),
      });
    }

    await prisma.activity.create({
      data: {
        leadId: created.id,
        type: "lead_created",
        message: `Lead imported from ${lead.source} with score ${scoreResult.score}/10`,
        metadataJson: { sourceUrl: lead.sourceUrl },
      },
    });

    if (scoreResult.tier === "hot") {
      await prisma.followUpTask.create({
        data: {
          leadId: created.id,
          channel: lead.phone ? "whatsapp" : "email",
          title: "Call hot lead",
          description: scoreResult.recommended_next_action,
          dueAt: new Date(),
        },
      });
    }
  }

  await prisma.leadList.update({
    where: { id: leadListId },
    data: {
      totalLeads: createdLeadIds.length,
      status: "completed",
    },
  });

  await prisma.providerRun.create({
    data: {
      provider: ProviderName.mock,
      inputJson: searchPlan as object,
      outputJson: { leadCount: createdLeadIds.length },
      status: "completed",
      creditsUsed: 0,
    },
  });

  return { leadCount: createdLeadIds.length, leadIds: createdLeadIds };
}

export async function rescoreLead(leadId: string) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { courseMatch: true, signals: true },
  });
  if (!lead) throw new Error("Lead not found");

  const claude = new ClaudeAIProvider();
  const courses = await prisma.course.findMany({ where: { active: true } });

  const enriched: EnrichedLead = {
    name: lead.name,
    title: lead.title,
    company: lead.company,
    college: lead.college,
    email: lead.email,
    phone: lead.phone,
    linkedinUrl: lead.linkedinUrl,
    currentStatus: lead.currentStatus,
    whatTheyAreLookingFor: lead.whatTheyAreLookingFor,
    location: lead.location,
    source: lead.source,
    sourceUrl: lead.sourceUrl,
    sourceEvidenceText: lead.sourceEvidenceText,
    dataConfidence: lead.dataConfidence,
  };

  let scoreResult: LeadScoreResult;
  try {
    scoreResult = claude.isConfigured()
      ? await claude.score(enriched, courses)
      : createFallbackScore(enriched);
  } catch {
    scoreResult = createFallbackScore(enriched);
  }

  const matchedCourse = await resolveCourseMatch(scoreResult.best_course_match);

  const updated = await prisma.lead.update({
    where: { id: leadId },
    data: {
      aiScore: scoreResult.score,
      aiScoreReason: scoreResult.one_line_reason,
      scoreBreakdownJson: scoreResult.breakdown as object,
      buyingIntentSignalsJson: scoreResult.signals as object[],
      courseMatchId: matchedCourse?.id,
      pipelineStage: PipelineStage.Scored,
    },
  });

  await prisma.activity.create({
    data: {
      leadId,
      type: "rescored",
      message: `Lead rescored to ${scoreResult.score}/10`,
    },
  });

  return updated;
}

export async function generateLeadOutreach(leadId: string) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { courseMatch: true },
  });
  if (!lead) throw new Error("Lead not found");

  const blocked = await isSuppressed(lead);
  if (blocked.blocked) {
    throw new Error(blocked.reason || "Lead is suppressed");
  }

  const course =
    lead.courseMatch ||
    (await prisma.course.findFirst({ where: { active: true } })) ||
    COURSE_CATALOG[0];

  const claude = new ClaudeAIProvider();
  const enriched: EnrichedLead = {
    name: lead.name,
    title: lead.title,
    company: lead.company,
    college: lead.college,
    email: lead.email,
    phone: lead.phone,
    linkedinUrl: lead.linkedinUrl,
    currentStatus: lead.currentStatus,
    whatTheyAreLookingFor: lead.whatTheyAreLookingFor,
    location: lead.location,
    source: lead.source,
    sourceUrl: lead.sourceUrl,
    sourceEvidenceText: lead.sourceEvidenceText,
    dataConfidence: lead.dataConfidence,
  };

  const variants = claude.isConfigured()
    ? await claude.generateMessages(enriched, {
        name: course.name,
        fee: "fee" in course ? (course as { fee: number }).fee : 55000,
        duration: "duration" in course ? (course as { duration: string }).duration : "4 months",
      })
    : createFallbackOutreach(enriched, course.name);

  const messages = [];

  for (const email of variants.emails) {
    messages.push(
      await prisma.outreachMessage.create({
        data: {
          leadId,
          channel: "email",
          variantNumber: email.variantNumber,
          subject: email.subject,
          body: email.body,
          status: "draft",
        },
      })
    );
  }

  for (const wa of variants.whatsapp) {
    messages.push(
      await prisma.outreachMessage.create({
        data: {
          leadId,
          channel: "whatsapp",
          variantNumber: wa.variantNumber,
          body: wa.body,
          status: "draft",
        },
      })
    );
  }

  for (const li of variants.linkedin) {
    messages.push(
      await prisma.outreachMessage.create({
        data: {
          leadId,
          channel: "linkedin",
          variantNumber: li.variantNumber,
          body: li.body,
          status: "draft",
        },
      })
    );
  }

  await prisma.lead.update({
    where: { id: leadId },
    data: { pipelineStage: PipelineStage.EmailDrafted },
  });

  await prisma.activity.create({
    data: {
      leadId,
      type: "outreach_generated",
      message: `Generated ${messages.length} outreach drafts`,
    },
  });

  return messages;
}

function createFallbackOutreach(lead: EnrichedLead, courseName: string) {
  const base = `Hi ${lead.name}, I noticed you're exploring ${lead.whatTheyAreLookingFor || "IT career options"} in ${lead.location || "your area"}. We offer job-oriented ${courseName} training with practical projects and placement support at NDM SK Technology. Interested in a free counselling call? WhatsApp 9770122064.`;

  return {
    emails: [
      {
        variantNumber: 1,
        subject: `Career opportunity in ${courseName}`,
        body: `${base}\n\nReply STOP to unsubscribe from future emails.`,
      },
      {
        variantNumber: 2,
        subject: "Job-ready IT training for freshers",
        body: `${base}\n\nReply STOP to unsubscribe from future emails.`,
      },
      {
        variantNumber: 3,
        subject: "Practical projects + placement support",
        body: `${base}\n\nReply STOP to unsubscribe from future emails.`,
      },
    ],
    whatsapp: [
      { variantNumber: 1, body: base },
      { variantNumber: 2, body: base },
      { variantNumber: 3, body: base },
    ],
    linkedin: [
      { variantNumber: 1, body: base },
      { variantNumber: 2, body: base },
      { variantNumber: 3, body: base },
    ],
    followUpEmails: [],
    followUpWhatsapp: [],
  };
}
