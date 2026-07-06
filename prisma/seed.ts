import { PrismaClient } from "@prisma/client";
import { COURSE_CATALOG } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  await prisma.course.deleteMany();

  for (const course of COURSE_CATALOG) {
    await prisma.course.create({
      data: {
        name: course.name,
        fee: course.fee,
        duration: course.duration,
        description: `${course.description} GST excluded 18%. Contact: 9770122064`,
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
