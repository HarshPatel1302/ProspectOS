import { describe, expect, it } from "vitest";
import {
  deriveCourseInterest,
  detectCsvFormat,
  mapItTrainingLeadsRow,
  normalizeImportRows,
} from "@/lib/csv/column-mapper";
import { validateImportRow } from "@/lib/validators/import-schema";

describe("column-mapper", () => {
  it("detects IT training leads export format", () => {
    expect(
      detectCsvFormat(["row_num", "prospect_full_name", "contact_professions_email"])
    ).toBe("it_training_leads");
  });

  it("maps a real export row into ProspectOS import columns", () => {
    const mapped = mapItTrainingLeadsRow({
      prospect_full_name: "Pradnya Khamkar",
      prospect_job_title: "Graduate engineering trainee",
      prospect_linkedin: "linkedin.com/in/pradnya-khamkar",
      prospect_company_name: "Ltimindtree",
      contact_professions_email: "pradnya.khamkar@ltimindtree.com",
      profile_city: "pune",
      profile_region_name: "maharashtra",
      profile_job_department_main: "engineering",
      business_naics_description: "Computer Systems Design and Related Services",
      prospect_id: "abc123",
    });

    expect(mapped.name).toBe("Pradnya Khamkar");
    expect(mapped.email).toBe("pradnya.khamkar@ltimindtree.com");
    expect(mapped.location).toBe("Pune, Maharashtra");
    expect(mapped.currentStatus).toContain("Graduate engineering trainee");
    expect(mapped.whatTheyAreLookingFor).toContain("Software Development");
    expect(mapped.linkedinUrl).toBe("https://linkedin.com/in/pradnya-khamkar");
    expect(mapped.source).toBe("it_training_leads_india");
  });

  it("derives AI course interest from title", () => {
    expect(deriveCourseInterest("Artificial intelligence intern", "engineering")).toContain(
      "AI"
    );
  });

  it("validates all mapped rows from the IT training export", () => {
    const rows = normalizeImportRows([
      {
        prospect_full_name: "Keerthi Sivan",
        prospect_job_title: "Artificial intelligence intern",
        prospect_company_name: "Tata consultancy services",
        contact_professions_email: "keerthi.sivan@tcs.com",
        profile_city: "ernakulam",
        profile_region_name: "kerala",
      },
      {
        prospect_full_name: "Madhavi Mukherjee",
        prospect_job_title: "Intern",
        prospect_company_name: "International business machines",
        contact_professions_email: "madhavimukherjee@ibm.com",
        profile_region_name: "",
        profile_city: "",
      },
    ]);

    expect(rows.format).toBe("it_training_leads");
    const results = rows.rows.map((row, index) => validateImportRow(row, index + 1));
    expect(results.every((result) => result.status !== "error")).toBe(true);
  });
});
