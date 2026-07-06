import {
  PrismaClient,
  PipelineStage,
  TaskStatus,
  OutreachChannel,
  MessageStatus,
} from "@prisma/client";
import { COURSE_CATALOG } from "../src/lib/constants";

const prisma = new PrismaClient();

const DEMO_LEADS = [
  { name: "Rahul Sharma", location: "Kharghar, Navi Mumbai", status: "Final-year BCA student", looking: "Full stack developer job", course: "Full Stack Development", score: 9, stage: PipelineStage.Scored },
  { name: "Priya Desai", location: "Mumbai", status: "MCA fresher", looking: "Data analyst internship", course: "Data Science / Data Analyst", score: 8, stage: PipelineStage.Contacted },
  { name: "Amit Kulkarni", location: "Thane", status: "Job seeker", looking: "AWS cloud engineer role", course: "Cloud Computing & AWS", score: 7, stage: PipelineStage.Enriched },
  { name: "Sneha Joshi", location: "Panvel", status: "B.E. CS student", looking: "Cyber security analyst job", course: "Cyber Security", score: 9, stage: PipelineStage.Interested },
  { name: "Vikram Mehta", location: "Pune", status: "Career switcher", looking: "AI/ML career switch", course: "Artificial Intelligence / AI", score: 6, stage: PipelineStage.New },
  { name: "Ananya Reddy", location: "Navi Mumbai", status: "BCA graduate", looking: "Web developer internship", course: "Full Stack Development", score: 8, stage: PipelineStage.FollowUp1 },
  { name: "Karan Nair", location: "Mumbai", status: "Internship seeker", looking: "Network security job", course: "Network Security", score: 7, stage: PipelineStage.EmailDrafted },
  { name: "Neha Gupta", location: "Kharghar", status: "Diploma IT student", looking: "IT support role", course: "Windows", score: 5, stage: PipelineStage.New },
  { name: "Rohan Iyer", location: "Thane", status: "Working professional", looking: "Python developer role", course: "Artificial Intelligence / AI", score: 6, stage: PipelineStage.Enriched },
  { name: "Pooja Shah", location: "Mumbai", status: "Final-year MCA", looking: "Data science job", course: "Data Science / Data Analyst", score: 9, stage: PipelineStage.CallBooked },
  { name: "Arjun Pillai", location: "Panvel", status: "Fresher", looking: "Software developer placement", course: "Full Stack Development", score: 4, stage: PipelineStage.NotFit },
  { name: "Divya Rao", location: "Pune", status: "Job seeker", looking: "Cloud DevOps role", course: "Cloud Computing & AWS", score: 7, stage: PipelineStage.FollowUp2 },
  { name: "Siddharth Verma", location: "Navi Mumbai", status: "BCA student", looking: "Cyber security internship", course: "Cyber Security", score: 8, stage: PipelineStage.Scored },
  { name: "Meera Patel", location: "Kharghar", status: "MCA student", looking: "Full stack internship", course: "Full Stack Development", score: 7, stage: PipelineStage.Contacted },
  { name: "Aditya Singh", location: "Mumbai", status: "B.E. graduate", looking: "AI engineer job", course: "Artificial Intelligence / AI", score: 8, stage: PipelineStage.Interested },
  { name: "Kavya Deshmukh", location: "Thane", status: "Fresher", looking: "Data analyst job", course: "Data Science / Data Analyst", score: 6, stage: PipelineStage.New },
  { name: "Nikhil Bose", location: "Panvel", status: "Job seeker", looking: "Network admin role", course: "Network Security", score: 5, stage: PipelineStage.NotInterested },
  { name: "Shreya Menon", location: "Mumbai", status: "Career switcher", looking: "Web development job", course: "Full Stack Development", score: 7, stage: PipelineStage.Enriched },
  { name: "Varun Khanna", location: "Pune", status: "Internship seeker", looking: "AWS certification path", course: "Cloud Computing & AWS", score: 6, stage: PipelineStage.Scored },
  { name: "Isha Malhotra", location: "Kharghar", status: "BCA final year", looking: "Placement oriented IT course", course: "Full Stack Development", score: 9, stage: PipelineStage.Converted },
];

async function main() {
  await prisma.activity.deleteMany();
  await prisma.outreachMessage.deleteMany();
  await prisma.followUpTask.deleteMany();
  await prisma.leadSignal.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.leadList.deleteMany();
  await prisma.providerRun.deleteMany();
  await prisma.suppression.deleteMany();
  await prisma.course.deleteMany();

  const courses = [];
  for (const course of COURSE_CATALOG) {
    courses.push(
      await prisma.course.create({
        data: {
          name: course.name,
          fee: course.fee,
          duration: course.duration,
          description: `${course.description} GST excluded 18%. Contact: 9770122064`,
        },
      })
    );
  }

  const courseMap = Object.fromEntries(courses.map((c) => [c.name, c]));

  const demoList = await prisma.leadList.create({
    data: {
      name: "Demo Mumbai Freshers List",
      prompt: "Find freshers in Mumbai/Navi Mumbai looking for IT jobs",
      location: "Mumbai",
      source: "mock",
      status: "completed",
      searchPlanJson: {
        target_personas: ["Freshers", "Students"],
        locations: ["Mumbai", "Navi Mumbai", "Kharghar"],
        lead_count: 20,
      },
      totalLeads: DEMO_LEADS.length,
      targetCourseId: courseMap["Full Stack Development"].id,
    },
  });

  for (const [index, demo] of DEMO_LEADS.entries()) {
    const course = courseMap[demo.course];
    const email =
      index % 3 === 0
        ? null
        : `${demo.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`;
    const phone =
      index % 4 === 0 ? null : `+919${String(700000000 + index).slice(0, 9)}`;

    const lead = await prisma.lead.create({
      data: {
        leadListId: demoList.id,
        name: demo.name,
        title: demo.status,
        college: "Mumbai University",
        email,
        emailStatus: email ? "Unverified" : "Missing",
        phone,
        phoneStatus: phone ? "Unverified" : "Missing",
        linkedinUrl:
          index % 5 === 0
            ? null
            : `https://linkedin.com/in/${demo.name.toLowerCase().replace(/\s+/g, "-")}`,
        currentStatus: demo.status,
        whatTheyAreLookingFor: demo.looking,
        location: demo.location,
        source: index % 2 === 0 ? "mock" : "manual",
        sourceUrl: `https://linkedin.com/in/demo-${index}`,
        sourceEvidenceText: `Evidence: ${demo.looking}. Location: ${demo.location}.`,
        dataConfidence: 40 + (index % 6) * 10,
        courseMatchId: course.id,
        aiScore: demo.score,
        aiScoreReason: `Strong fit for ${demo.course} based on intent and location`,
        scoreBreakdownJson: {
          course_fit: demo.score * 3,
          buying_intent: demo.score * 2,
          contactability: email || phone ? 12 : 5,
          location_fit: 8,
          budget_signal: 5,
          source_confidence: 7,
        },
        buyingIntentSignalsJson: [
          {
            label: "Job search intent",
            evidence: demo.looking,
            confidence: 0.8,
          },
        ],
        pipelineStage: demo.stage,
        nextFollowUpAt: new Date(Date.now() + (index - 10) * 86400000),
        notes: index === 0 ? "Hot lead — call first thing in the morning" : undefined,
      },
    });

    await prisma.leadSignal.create({
      data: {
        leadId: lead.id,
        type: "intent",
        label: "Looking for opportunity",
        evidence: demo.looking,
        confidence: 0.75,
        sourceUrl: lead.sourceUrl,
      },
    });

    if (demo.score >= 8) {
      await prisma.followUpTask.create({
        data: {
          leadId: lead.id,
          channel: OutreachChannel.whatsapp,
          title: `Follow up with ${demo.name}`,
          description: `Hot lead interested in ${demo.course}. Call or WhatsApp today.`,
          dueAt: new Date(Date.now() - (index % 3) * 3600000),
          status: index % 4 === 0 ? TaskStatus.done : TaskStatus.pending,
        },
      });
    }

    if (index < 5) {
      await prisma.outreachMessage.create({
        data: {
          leadId: lead.id,
          channel: OutreachChannel.whatsapp,
          variantNumber: 1,
          body: `Hi ${demo.name}, saw you're exploring ${demo.looking}. We offer ${demo.course} with practical projects at NDM SK Technology. Free counselling? WhatsApp 9770122064.`,
          status: MessageStatus.draft,
        },
      });
    }

    await prisma.activity.create({
      data: {
        leadId: lead.id,
        type: "seed",
        message: "Demo lead seeded",
      },
    });
  }

  await prisma.suppression.create({
    data: {
      email: "donotcontact@example.com",
      reason: "Requested opt-out",
    },
  });

  await prisma.providerRun.create({
    data: {
      provider: "mock",
      status: "completed",
      creditsUsed: 0,
      outputJson: { seededLeads: DEMO_LEADS.length },
    },
  });

  console.log(`Seeded ${courses.length} courses and ${DEMO_LEADS.length} demo leads`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
