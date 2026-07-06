import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MOCK_SOURCES = ["mock"];

async function main() {
  const mockLeads = await prisma.lead.findMany({
    where: { source: { in: MOCK_SOURCES } },
    select: { id: true },
  });
  const mockLeadIds = mockLeads.map((l) => l.id);

  console.log(`Removing ${mockLeadIds.length} mock leads...`);

  if (mockLeadIds.length > 0) {
    await prisma.activity.deleteMany({ where: { leadId: { in: mockLeadIds } } });
    await prisma.outreachMessage.deleteMany({ where: { leadId: { in: mockLeadIds } } });
    await prisma.followUpTask.deleteMany({ where: { leadId: { in: mockLeadIds } } });
    await prisma.leadSignal.deleteMany({ where: { leadId: { in: mockLeadIds } } });
    await prisma.lead.deleteMany({ where: { id: { in: mockLeadIds } } });
  }

  const mockLists = await prisma.leadList.findMany({
    where: { source: { in: MOCK_SOURCES } },
    select: { id: true },
  });

  if (mockLists.length > 0) {
    await prisma.campaign.deleteMany({
      where: { leadListId: { in: mockLists.map((l) => l.id) } },
    });
    await prisma.leadList.deleteMany({
      where: { id: { in: mockLists.map((l) => l.id) } },
    });
    console.log(`Removed ${mockLists.length} mock lead lists.`);
  }

  const remaining = await prisma.lead.count();
  console.log(`Done. Real leads remaining: ${remaining}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
