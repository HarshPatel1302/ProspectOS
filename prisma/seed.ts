import { PrismaClient } from "@prisma/client";
import { COURSE_CATALOG } from "../src/lib/constants";

const prisma = new PrismaClient();

const HIGHLIGHTS = [
  "Placement guarantee as per company terms",
  "Practical learning and live projects",
  "Industry expert trainers",
  "Certification upon completion",
  "Career growth support",
];

async function main() {
  await prisma.course.deleteMany();

  for (const course of COURSE_CATALOG) {
    await prisma.course.create({
      data: {
        name: course.name,
        fee: course.fee,
        duration: course.duration,
        description: course.description,
        placementGuarantee: "100% placement guarantee as per company terms",
        gstNote: "GST excluded 18%",
        highlightsJson: HIGHLIGHTS,
      },
    });
  }

  console.log(`Seeded ${COURSE_CATALOG.length} courses (no demo leads)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
