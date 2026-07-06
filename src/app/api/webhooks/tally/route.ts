import { NextRequest, NextResponse } from "next/server";
import {
  buildTallyNotes,
  parseTallyWebhook,
  type TallyWebhookPayload,
} from "@/lib/integrations/tally";
import { importInboundLead } from "@/lib/pipeline/import-lead";
import { apiError } from "@/lib/api/leads-query";
import { formatHotLeadAlert, sendTelegramAlert } from "@/lib/integrations/telegram";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as TallyWebhookPayload;

    if (payload.eventType && payload.eventType !== "FORM_RESPONSE") {
      return NextResponse.json({ ok: true, skipped: true, reason: "Not a form response" });
    }

    const { raw, meta } = parseTallyWebhook(payload);
    const notes = buildTallyNotes(meta);

    if (!raw.phone && !raw.email) {
      return apiError("Form submission missing phone and email", 400);
    }

    const result = await importInboundLead({
      raw,
      notes,
      leadListName: "Tally Form Leads",
    });

    if (result.duplicate) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        leadId: result.lead.id,
        message: "Lead already exists — not duplicated",
      });
    }

    if ((result.lead.aiScore ?? 0) >= 8) {
      const course = result.lead.courseMatchId
        ? await prisma.course.findUnique({ where: { id: result.lead.courseMatchId } })
        : null;
      void sendTelegramAlert(
        formatHotLeadAlert({
          name: result.lead.name,
          phone: result.lead.phone,
          aiScore: result.lead.aiScore,
          courseName: course?.name,
        })
      );
    }

    return NextResponse.json({
      ok: true,
      created: true,
      leadId: result.lead.id,
      name: result.lead.name,
      aiScore: result.lead.aiScore,
      message: "Lead imported and scored successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook processing failed";
    console.error("[tally-webhook]", message, error);
    return apiError(message, 500);
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Tally webhook endpoint. Configure this URL in Tally form integrations.",
    endpoint: "/api/webhooks/tally",
  });
}
