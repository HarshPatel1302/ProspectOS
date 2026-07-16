import { prisma } from "@/lib/db/prisma";
import { realLeadsFilter } from "@/lib/api/leads-query";

export type LeadAuditReport = {
  totalLeads: number;
  bySource: Array<{ source: string; count: number }>;
  duplicateEmails: Array<{ email: string; count: number }>;
  duplicatePhones: Array<{ phone: string; count: number }>;
  duplicateLinkedIn: Array<{ linkedinUrl: string; count: number }>;
  duplicateKeyCollisions: Array<{ duplicateKey: string; count: number }>;
  followUpTasks: {
    total: number;
    pending: number;
    uniqueLeadsWithPending: number;
    leadsWithFiveTasks: number;
  };
};

export async function runLeadAudit(): Promise<LeadAuditReport> {
  const [
    totalLeads,
    bySourceRaw,
    duplicateEmails,
    duplicatePhones,
    duplicateLinkedIn,
    duplicateKeyCollisions,
    totalTasks,
    pendingTasks,
    uniquePendingLeads,
    leadsWithFiveTasks,
  ] = await Promise.all([
    prisma.lead.count({ where: realLeadsFilter }),
    prisma.lead.groupBy({
      by: ["source"],
      _count: true,
      where: realLeadsFilter,
      orderBy: { _count: { source: "desc" } },
    }),
    prisma.$queryRaw<Array<{ email: string; count: bigint }>>`
      SELECT LOWER(email) as email, COUNT(*)::int as count
      FROM "Lead"
      WHERE email IS NOT NULL AND email != '' AND source NOT IN ('mock')
      GROUP BY LOWER(email)
      HAVING COUNT(*) > 1
      ORDER BY count DESC
      LIMIT 20
    `,
    prisma.$queryRaw<Array<{ phone: string; count: bigint }>>`
      SELECT phone, COUNT(*)::int as count
      FROM "Lead"
      WHERE phone IS NOT NULL AND phone != '' AND source NOT IN ('mock')
      GROUP BY phone
      HAVING COUNT(*) > 1
      ORDER BY count DESC
      LIMIT 20
    `,
    prisma.$queryRaw<Array<{ linkedinUrl: string; count: bigint }>>`
      SELECT "linkedinUrl", COUNT(*)::int as count
      FROM "Lead"
      WHERE "linkedinUrl" IS NOT NULL AND "linkedinUrl" != '' AND source NOT IN ('mock')
      GROUP BY "linkedinUrl"
      HAVING COUNT(*) > 1
      ORDER BY count DESC
      LIMIT 20
    `,
    prisma.$queryRaw<Array<{ duplicateKey: string; count: bigint }>>`
      SELECT "duplicateKey", COUNT(*)::int as count
      FROM "Lead"
      WHERE "duplicateKey" IS NOT NULL AND source NOT IN ('mock')
      GROUP BY "duplicateKey"
      HAVING COUNT(*) > 1
      ORDER BY count DESC
      LIMIT 20
    `,
    prisma.followUpTask.count({ where: { lead: realLeadsFilter } }),
    prisma.followUpTask.count({
      where: { status: "pending", lead: realLeadsFilter },
    }),
    prisma.followUpTask.groupBy({
      by: ["leadId"],
      where: { status: "pending", lead: realLeadsFilter },
      _count: true,
    }),
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::int as count FROM (
        SELECT "leadId" FROM "FollowUpTask"
        GROUP BY "leadId"
        HAVING COUNT(*) = 5
      ) t
    `,
  ]);

  return {
    totalLeads,
    bySource: bySourceRaw.map((r) => ({ source: r.source, count: r._count })),
    duplicateEmails: duplicateEmails.map((r) => ({
      email: r.email,
      count: Number(r.count),
    })),
    duplicatePhones: duplicatePhones.map((r) => ({
      phone: r.phone,
      count: Number(r.count),
    })),
    duplicateLinkedIn: duplicateLinkedIn.map((r) => ({
      linkedinUrl: r.linkedinUrl,
      count: Number(r.count),
    })),
    duplicateKeyCollisions: duplicateKeyCollisions.map((r) => ({
      duplicateKey: r.duplicateKey,
      count: Number(r.count),
    })),
    followUpTasks: {
      total: totalTasks,
      pending: pendingTasks,
      uniqueLeadsWithPending: uniquePendingLeads.length,
      leadsWithFiveTasks: Number(leadsWithFiveTasks[0]?.count ?? 0),
    },
  };
}
