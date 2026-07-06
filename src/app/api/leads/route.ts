import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { buildLeadOrderBy, buildLeadWhere, apiError } from "@/lib/api/leads-query";
import { manualLeadSchema } from "@/lib/validators/schemas";
import { importInboundLead } from "@/lib/pipeline/import-lead";
import type { RawLead } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 50);
  const skip = (page - 1) * limit;

  const where = buildLeadWhere(searchParams);
  const orderBy = buildLeadOrderBy(searchParams);

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        courseMatch: true,
        _count: { select: { signals: true, outreachMessages: true, followUpTasks: true } },
      },
    }),
    prisma.lead.count({ where }),
  ]);

  return NextResponse.json({
    leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = manualLeadSchema.parse(body);

    if (!parsed.phone && !parsed.email) {
      return apiError("Phone or email is required for a real lead");
    }

    const location = [parsed.city, parsed.state].filter(Boolean).join(", ") || parsed.city || parsed.state;
    const raw: RawLead = {
      name: parsed.name,
      phone: parsed.phone || null,
      email: parsed.email || null,
      location: location || null,
      title: parsed.studentType || parsed.qualification || null,
      educationStream: parsed.qualification || null,
      currentStatus: parsed.studentType || null,
      whatTheyAreLookingFor: parsed.whatTheyAreLookingFor || parsed.courseInterest || null,
      source: parsed.source || "manual",
      sourceUrl: null,
      sourceEvidenceText: `Manual entry from ${parsed.source}`,
      buyingIntentSignals: parsed.courseInterest
        ? [{ label: "Course interest", evidence: parsed.courseInterest, confidence: 0.8 }]
        : [],
    };

    const result = await importInboundLead({
      raw,
      notes: parsed.notes || undefined,
      leadListName: "Manual Leads",
    });

    if (result.duplicate) {
      return NextResponse.json({
        lead: result.lead,
        duplicate: true,
        message: "Lead already exists",
      });
    }

    return NextResponse.json({ lead: result.lead, created: true }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create lead";
    return apiError(message, 500);
  }
}
