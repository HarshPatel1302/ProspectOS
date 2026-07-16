import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { PipelineStage, Prisma } from "@prisma/client";
import type { LeadFilters, LeadSortField } from "@/types";

export const MOCK_LEAD_SOURCES = ["mock"] as const;

export const realLeadsFilter: Prisma.LeadWhereInput = {
  source: { notIn: [...MOCK_LEAD_SOURCES] },
};

export const realLeadListsFilter: Prisma.LeadListWhereInput = {
  source: { notIn: [...MOCK_LEAD_SOURCES] },
};

export function withRealLeadsOnly(
  where: Prisma.LeadWhereInput = {}
): Prisma.LeadWhereInput {
  return { AND: [realLeadsFilter, where] };
}

export function buildLeadWhere(query: URLSearchParams): Prisma.LeadWhereInput {
  const excludeDnc = query.get("excludeDnc") !== "false";

  const filters: LeadFilters = {
    scoreTier: (query.get("scoreTier") as LeadFilters["scoreTier"]) || undefined,
    hasEmail: query.get("hasEmail") === "true" ? true : undefined,
    hasPhone: query.get("hasPhone") === "true" ? true : undefined,
    location: query.get("location") || undefined,
    city: query.get("city") || undefined,
    state: query.get("state") || undefined,
    courseInterest: query.get("courseInterest") || undefined,
    pipelineStage: (query.get("pipelineStage") as PipelineStage) || undefined,
    source: query.get("source") || undefined,
    followUpDue: query.get("followUpDue") === "true" ? true : undefined,
    excludeDnc,
    search: query.get("search") || undefined,
    leadListId: query.get("leadListId") || undefined,
  };

  const where: Prisma.LeadWhereInput = {};
  const andClauses: Prisma.LeadWhereInput[] = [];

  if (excludeDnc) {
    andClauses.push({ doNotContact: false });
    andClauses.push({ pipelineStage: { not: PipelineStage.DNC } });
  }

  if (filters.leadListId) where.leadListId = filters.leadListId;
  if (filters.location) where.location = { contains: filters.location, mode: "insensitive" };
  if (filters.city) where.city = { contains: filters.city, mode: "insensitive" };
  if (filters.state) where.state = { contains: filters.state, mode: "insensitive" };
  if (filters.courseInterest) {
    andClauses.push({
      OR: [
        { courseInterest: { contains: filters.courseInterest, mode: "insensitive" } },
        { whatTheyAreLookingFor: { contains: filters.courseInterest, mode: "insensitive" } },
      ],
    });
  }
  if (filters.pipelineStage) where.pipelineStage = filters.pipelineStage;
  if (filters.source) where.source = filters.source;
  if (filters.hasEmail) where.email = { not: null };
  if (filters.hasPhone) where.phone = { not: null };
  if (filters.followUpDue) {
    where.nextFollowUpAt = { lte: new Date() };
    andClauses.push({
      pipelineStage: {
        notIn: [PipelineStage.Converted, PipelineStage.DNC, PipelineStage.NotInterested],
      },
    });
  }

  if (filters.scoreTier === "hot") where.aiScore = { gte: 8 };
  if (filters.scoreTier === "warm") where.aiScore = { gte: 5, lte: 7 };
  if (filters.scoreTier === "cold") where.aiScore = { lt: 5 };

  if (filters.search) {
    andClauses.push({
      OR: [
        { name: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
        { phone: { contains: filters.search, mode: "insensitive" } },
        { location: { contains: filters.search, mode: "insensitive" } },
        { city: { contains: filters.search, mode: "insensitive" } },
      ],
    });
  }

  if (andClauses.length) {
    where.AND = andClauses;
  }

  return withRealLeadsOnly(where);
}

export function buildLeadOrderBy(query: URLSearchParams): Prisma.LeadOrderByWithRelationInput {
  const sort = (query.get("sort") as LeadSortField) || "createdAt";
  const dir = query.get("dir") === "asc" ? "asc" : "desc";

  switch (sort) {
    case "aiScore":
      return { aiScore: dir };
    case "name":
      return { name: dir };
    case "location":
      return { location: dir };
    case "nextFollowUpAt":
      return { nextFollowUpAt: dir };
    default:
      return { createdAt: dir };
  }
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}
