import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { addToSuppressionList } from "@/lib/pipeline/suppression";
import { suppressionSchema } from "@/lib/validators/schemas";
import { apiError } from "@/lib/api/leads-query";

export async function GET() {
  const suppressions = await prisma.suppression.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ suppressions });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = suppressionSchema.parse(body);
    const suppression = await addToSuppressionList(parsed);
    return NextResponse.json({ suppression });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add suppression";
    return apiError(message, 500);
  }
}
