import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getActiveAIProvider } from "@/lib/config/app-mode";
import { assertOutreachAllowed } from "@/lib/compliance/rules";
import { COURSE_CATALOG } from "@/lib/constants";
import type { EnrichedLead } from "@/types";
import { apiError } from "@/lib/api/leads-query";

function fallbackCallScript(lead: { name: string; whatTheyAreLookingFor?: string | null }, courseName: string) {
  return {
    opening: `Hi ${lead.name}, this is from NDM SK Technology. Am I speaking with ${lead.name}?`,
    qualificationQuestions: [
      "What is your current qualification or job status?",
      "Are you looking for a job or internship in the next 3-6 months?",
      "Do you have any coding or IT background?",
    ],
    objectionHandling: {
      fees_high: "We can discuss installment options if available. GST is 18% separate from the course fee.",
      need_time: "No problem. Can I share course details on WhatsApp so you can review?",
      placement_doubt: "Placement support/guarantee is as per company terms with practical project training.",
      online_class_doubt: "Training includes live sessions and hands-on projects, not just recorded videos.",
    },
    courseRecommendation: `Based on your interest in ${lead.whatTheyAreLookingFor || "IT careers"}, ${courseName} looks like the best fit.`,
    closingLine: "Can we schedule a free counselling call, or should I WhatsApp you the course details?",
    followUpNote: "Send course brochure on WhatsApp 9770122064 if no immediate decision.",
  };
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { courseMatch: true },
    });
    if (!lead) return apiError("Lead not found", 404);
    assertOutreachAllowed(lead);

    const course =
      lead.courseMatch ||
      (await prisma.course.findFirst({ where: { active: true } }));

    const courseInfo = course
      ? { name: course.name, fee: course.fee, duration: course.duration }
      : { name: COURSE_CATALOG[0].name, fee: COURSE_CATALOG[0].fee, duration: COURSE_CATALOG[0].duration };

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

    const activeAI = getActiveAIProvider();
    const script = activeAI.outreach
      ? await activeAI.outreach.generateCallScript(enriched, courseInfo)
      : fallbackCallScript(lead, courseInfo.name);

    await prisma.activity.create({
      data: {
        leadId: id,
        type: "call_script_generated",
        message: "Call script generated",
        metadataJson: script as object,
      },
    });

    return NextResponse.json({ script });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Call script generation failed";
    return apiError(message, 500);
  }
}
