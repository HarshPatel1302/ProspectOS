import { prisma } from "@/lib/db/prisma";
import { calculateDataConfidence } from "@/lib/pipeline/confidence";
import { getLeadDedupeKey } from "@/lib/pipeline/dedupe";
import { isSuppressed } from "@/lib/pipeline/suppression";
import {
  ClaudeAIProvider,
  createFallbackScore,
} from "@/lib/providers/claude-ai-provider";
import { PipelineStage, ProviderName } from "@prisma/client";
import type { EnrichedLead, RawLead } from "@/types";

export type InboundLeadInput = {
  raw: RawLead;
  notes?: string;
  leadListName?: string;
  skipScoring?: boolean;
};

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

export async function importInboundLead(input: InboundLeadInput) {
  const { raw, notes, leadListName, skipScoring } = input;

  if (!raw.name?.trim()) {
    throw new Error("Lead name is required");
  }

  const blocked = await isSuppressed({
    email: raw.email,
    phone: raw.phone,
    linkedinUrl: raw.linkedinUrl,
  });
  if (blocked.blocked) {
    throw new Error(blocked.reason || "Lead is suppressed");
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
  const claude = new ClaudeAIProvider();

  let scoreResult;
  try {
    scoreResult = claude.isConfigured() && !skipScoring
      ? await claude.score(enriched, courses)
      : createFallbackScore(enriched);
  } catch {
    scoreResult = createFallbackScore(enriched);
  }

  const matchedCourse = await resolveCourseMatch(scoreResult.best_course_match);

  const lead = await prisma.lead.create({
    data: {
      leadListId: list.id,
      name: raw.name,
      title: raw.title,
      college: raw.college,
      email: raw.email,
      emailStatus: raw.email ? "Unverified" : "Missing",
      phone: raw.phone,
      phoneStatus: raw.phone ? "Unverified" : "Missing",
      linkedinUrl: raw.linkedinUrl,
      educationStream: raw.educationStream,
      currentStatus: raw.currentStatus,
      whatTheyAreLookingFor: raw.whatTheyAreLookingFor,
      location: raw.location,
      source: raw.source,
      sourceUrl: raw.sourceUrl,
      sourceEvidenceText: raw.sourceEvidenceText,
      dataConfidence: enriched.dataConfidence,
      courseMatchId: matchedCourse?.id,
      aiScore: scoreResult.score,
      aiScoreReason: scoreResult.one_line_reason,
      scoreBreakdownJson: scoreResult.breakdown as object,
      buyingIntentSignalsJson: scoreResult.signals as object[],
      pipelineStage: PipelineStage.Scored,
      nextFollowUpAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      notes: notes || undefined,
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

  if (scoreResult.tier === "hot" || scoreResult.score >= 8) {
    await prisma.followUpTask.create({
      data: {
        leadId: lead.id,
        channel: raw.phone ? "whatsapp" : "email",
        title: `Call new hot lead: ${raw.name}`,
        description: scoreResult.recommended_next_action,
        dueAt: new Date(),
      },
    });
  }

  await prisma.providerRun.create({
    data: {
      provider: ProviderName.claude,
      inputJson: { source: raw.source, name: raw.name },
      outputJson: { leadId: lead.id, score: scoreResult.score },
      status: "completed",
      creditsUsed: 0,
    },
  });

  return { lead, duplicate: false, created: true, score: scoreResult };
}
