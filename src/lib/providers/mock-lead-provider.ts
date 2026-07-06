import { TARGET_LOCATIONS } from "@/lib/constants";
import { calculateDataConfidence } from "@/lib/pipeline/confidence";
import type { EnrichedLead, RawLead, SearchPlan } from "@/types";
import type { EnrichmentProvider, LeadSourceProvider } from "./types";

const FIRST_NAMES = [
  "Rahul", "Priya", "Amit", "Sneha", "Vikram", "Ananya", "Karan", "Neha",
  "Rohan", "Pooja", "Arjun", "Divya", "Siddharth", "Meera", "Aditya",
  "Kavya", "Nikhil", "Shreya", "Varun", "Isha",
];

const LAST_NAMES = [
  "Sharma", "Patel", "Singh", "Desai", "Kulkarni", "Joshi", "Mehta",
  "Reddy", "Nair", "Gupta", "Iyer", "Pillai", "Shah", "Rao", "Verma",
];

const STATUSES = [
  "Final-year BCA student",
  "MCA fresher",
  "B.E. Computer Science student",
  "Job seeker after graduation",
  "Career switcher from non-IT",
  "Internship seeker",
  "Working professional upskilling",
  "BCA graduate",
  "Diploma in IT student",
];

const LOOKING_FOR = [
  "Full stack developer job",
  "Data analyst internship",
  "AI/ML career switch",
  "AWS cloud engineer role",
  "Cyber security analyst job",
  "Web developer internship",
  "Python developer fresher job",
  "IT support role",
  "Network security job",
  "Software developer placement",
];

const COLLEGES = [
  "Mumbai University",
  "D.Y. Patil University",
  "KJSCE Mumbai",
  "Pillai College Navi Mumbai",
  "Bharati Vidyapeeth Pune",
  "Thane IT College",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function maybeNull<T>(value: T, probability = 0.3): T | null {
  return Math.random() > probability ? value : null;
}

function generatePhone(): string | null {
  if (Math.random() < 0.25) return null;
  return `+91${Math.floor(9000000000 + Math.random() * 999999999)}`;
}

function generateEmail(name: string): string | null {
  if (Math.random() < 0.35) return null;
  const slug = name.toLowerCase().replace(/\s+/g, ".");
  return `${slug}${Math.floor(Math.random() * 99)}@gmail.com`;
}

export class MockLeadProvider implements LeadSourceProvider {
  name = "mock";

  async runSearch(searchPlan: SearchPlan): Promise<RawLead[]> {
    const count = Math.min(searchPlan.lead_count, 50);
    const locations =
      searchPlan.locations.length > 0 ? searchPlan.locations : [...TARGET_LOCATIONS];

    const leads: RawLead[] = [];

    for (let i = 0; i < count; i++) {
      const firstName = pick(FIRST_NAMES);
      const lastName = pick(LAST_NAMES);
      const name = `${firstName} ${lastName}`;
      const location = pick(locations);
      const currentStatus = pick(STATUSES);
      const lookingFor = pick(LOOKING_FOR);
      const college = pick(COLLEGES);
      const sourceUrl = `https://linkedin.com/in/demo-${firstName.toLowerCase()}-${lastName.toLowerCase()}-${i + 1}`;
      const evidence = `Profile mentions: ${lookingFor}. Status: ${currentStatus}. Location: ${location}.`;

      leads.push({
        name,
        title: currentStatus,
        college,
        company: maybeNull(`${college} Alumni Network`),
        email: generateEmail(name),
        phone: generatePhone(),
        linkedinUrl: maybeNull(sourceUrl, 0.15),
        twitterUrl: maybeNull(`https://x.com/${firstName.toLowerCase()}${i}`, 0.7),
        website: null,
        industry: "Education / Job Seeker",
        educationStream: pick(["BCA", "MCA", "B.E. CS", "B.Sc IT", "Diploma IT"]),
        currentStatus,
        whatTheyAreLookingFor: lookingFor,
        location,
        source: "mock",
        sourceUrl,
        sourceEvidenceText: evidence,
        buyingIntentSignals: [
          {
            label: "Job search intent",
            evidence: lookingFor,
            confidence: 0.6 + Math.random() * 0.3,
            type: "intent",
            sourceUrl,
          },
        ],
      });
    }

    return leads;
  }
}

export class PassThroughEnrichmentProvider implements EnrichmentProvider {
  name = "pass-through";

  async enrich(rawLead: RawLead): Promise<EnrichedLead> {
    return {
      ...rawLead,
      emailStatus: rawLead.email ? "Unverified" : "Missing",
      phoneStatus: rawLead.phone ? "Unverified" : "Missing",
      dataConfidence: calculateDataConfidence(rawLead),
    };
  }
}
