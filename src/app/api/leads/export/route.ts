import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { buildLeadOrderBy, buildLeadWhere } from "@/lib/api/leads-query";
import { leadsToCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const where = buildLeadWhere(searchParams);
  const orderBy = buildLeadOrderBy(searchParams);

  const leads = await prisma.lead.findMany({
    where,
    orderBy,
    include: { courseMatch: true },
  });

  const csv = leadsToCsv(leads);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="prospectos-leads-${Date.now()}.csv"`,
    },
  });
}
