import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const before = await prisma.lead.count();
  console.log(`Removing ${before} leads and related records...`);

  await prisma.activity.deleteMany();
  await prisma.outreachMessage.deleteMany();
  await prisma.followUpTask.deleteMany();
  await prisma.leadSignal.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.leadList.deleteMany();

  const after = await prisma.lead.count();
  const courses = await prisma.course.count();
  console.log(`Done. Leads remaining: ${after}. Courses kept: ${courses}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
