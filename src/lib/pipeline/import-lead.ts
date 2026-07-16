import { prisma } from "@/lib/db/prisma";
import { assertLeadCanBeImported, sanitizeContact } from "@/lib/compliance/rules";
import { calculateDataConfidence } from "@/lib/pipeline/confidence";
import { getLeadDedupeKey } from "@/lib/pipeline/dedupe";
import { createFollowUpSequence } from "@/lib/followups/sequence";
import { getAIProviderName, scoreLeadWithAI } from "@/lib/providers/ai-resolver";
import { PipelineStage, ScoreTier } from "@prisma/client";
import type { EnrichedLead, RawLead } from "@/types";

export type InboundLeadInput = {
  raw: RawLead;
  notes?: string;
  leadListName?: string;
  skipScoring?: boolean;
};

function parseLocationParts(location?: string | null) {
  if (!location) return { city: null, state: null, area: null };
  const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { city: parts[0], state: parts[parts.length - 1], area: parts.slice(1, -1).join(", ") || null };
  }
  return { city: parts[0] || null, state: null, area: null };
}

async function getOrCreateInboundList(name: string, source: string) {
  const existing = await prisma.leadList.findFirst({
    where: { name, source },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;

  return prisma.leadList.create({
    data: {
      name,
      prompt: `Inbound leads from ${source}`,
      source,
      status: "completed",
      location: "Mumbai / Navi Mumbai / Pune",
    },
  });
}

async function resolveCourseMatch(courseName: string) {
  const course = await prisma.course.findFirst({
    where: { name: { contains: courseName.split("/")[0].trim(), mode: "insensitive" } },
  });
  return course || prisma.course.findFirst({ where: { active: true } });
}

async function findDuplicateLead(raw: RawLead) {
  const key = getLeadDedupeKey(raw);
  if (!key) return null;

  if (key.startsWith("email:")) {
    return prisma.lead.findFirst({ where: { email: { equals: raw.email!, mode: "insensitive" } } });
  }
  if (key.startsWith("phone:")) {
    const phone = raw.phone?.replace(/\D/g, "");
    if (!phone) return null;
    return prisma.lead.findFirst({ where: { phone: { contains: phone.slice(-10) } } });
  }
  if (key.startsWith("linkedin:")) {
    return prisma.lead.findFirst({ where: { linkedinUrl: raw.linkedinUrl! } });
  }
  return prisma.lead.findFirst({
    where: {
      name: raw.name,
      location: raw.location || undefined,
    },
  });
}

function toScoreTier(tier: string): ScoreTier {
  if (tier === "hot" || tier === "warm" || tier === "cold") return tier;
  return "unscored";
}

export async function importInboundLead(input: InboundLeadInput) {
  const { raw: rawInput, notes, leadListName, skipScoring } = input;

  const raw: RawLead = {
    ...rawInput,
    email: sanitizeContact(rawInput.email),
    phone: sanitizeContact(rawInput.phone),
  };

  if (!raw.name?.trim()) {
    throw new Error("Lead name is required");
  }

  const canImport = await assertLeadCanBeImported({
    email: raw.email,
    phone: raw.phone,
    linkedinUrl: raw.linkedinUrl,
  });
  if (!canImport.ok) {
    throw new Error(canImport.reason);
  }

  const duplicate = await findDuplicateLead(raw);
  if (duplicate) {
    return { lead: duplicate, duplicate: true, created: false };
  }

  const list = await getOrCreateInboundList(
    leadListName || `Inbound - ${raw.source}`,
    raw.source
  );

  const enriched: EnrichedLead = {
    ...raw,
    emailStatus: raw.email ? "Unverified" : "Missing",
    phoneStatus: raw.phone ? "Unverified" : "Missing",
    dataConfidence: calculateDataConfidence(raw),
  };

  const courses = await prisma.course.findMany({ where: { active: true } });
  const scoreResult = await scoreLeadWithAI(enriched, courses, skipScoring);
  const matchedCourse = await resolveCourseMatch(scoreResult.best_course_match);
  const locationParts = parseLocationParts(raw.location);
  const dedupeKey = getLeadDedupeKey(raw);

  const lead = await prisma.lead.create({
    data: {
      leadListId: list.id,
      name: raw.name,
      title: raw.title,
      college: raw.college,
      company: raw.company,
      collegeOrCompany: raw.college || raw.company || undefined,
      email: raw.email,
      emailStatus: raw.email ? "Unverified" : "Missing",
      phone: raw.phone,
      phoneStatus: raw.phone ? "Unverified" : "Missing",
      whatsappNumber: raw.phone || undefined,
      linkedinUrl: raw.linkedinUrl,
      industry: raw.industry,
      educationStream: raw.educationStream,
      currentStatus: raw.currentStatus,
      whatTheyAreLookingFor: raw.whatTheyAreLookingFor,
      courseInterest: raw.whatTheyAreLookingFor || undefined,
      location: raw.location,
      city: locationParts.city,
      state: locationParts.state,
      area: locationParts.area,
      source: raw.source,
      sourceUrl: raw.sourceUrl,
      sourceEvidenceText: raw.sourceEvidenceText,
      dataConfidence: enriched.dataConfidence,
      courseMatchId: matchedCourse?.id,
      courseFee: matchedCourse?.fee,
      duration: matchedCourse?.duration,
      aiScore: scoreResult.score,
      scoreTier: toScoreTier(scoreResult.tier),
      aiScoreReason: scoreResult.one_line_reason,
      scoreBreakdownJson: scoreResult.breakdown as object,
      buyingIntentSignalsJson: scoreResult.signals as object[],
      pipelineStage: PipelineStage.Scored,
      nextFollowUpAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      duplicateKey: dedupeKey || undefined,
      notes: notes || undefined,
      assignedTo: "Harsh",
    },
  });

  if (scoreResult.signals?.length) {
    await prisma.leadSignal.createMany({
      data: scoreResult.signals.map((signal) => ({
        leadId: lead.id,
        type: "intent",
        label: signal.label,
        evidence: signal.evidence,
        confidence: signal.confidence,
        sourceUrl: raw.sourceUrl,
      })),
    });
  }

  await prisma.activity.create({
    data: {
      leadId: lead.id,
      type: "inbound_import",
      message: `Real lead imported from ${raw.source}`,
      metadataJson: { sourceUrl: raw.sourceUrl, score: scoreResult.score },
    },
  });

  await prisma.leadList.update({
    where: { id: list.id },
    data: { totalLeads: { increment: 1 } },
  });

  await createFollowUpSequence(lead.id);

  await prisma.providerRun.create({
    data: {
      provider: getAIProviderName(),
      inputJson: { source: raw.source, name: raw.name },
      outputJson: { leadId: lead.id, score: scoreResult.score },
      status: "completed",
      creditsUsed: 0,
    },
  });

  return { lead, duplicate: false, created: true, score: scoreResult };
}
