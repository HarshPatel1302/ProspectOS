export type CsvFormat = "prospectos" | "it_training_leads";

const IT_TRAINING_HEADERS = ["prospect_full_name", "contact_professions_email"] as const;

function titleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function normalizeLinkedIn(url?: string | null): string | null {
  if (!url?.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("http")) return trimmed;
  return `https://${trimmed}`;
}

function pickLinkedIn(row: Record<string, string>): string | null {
  const direct = normalizeLinkedIn(row.prospect_linkedin || row.linkedinUrl);
  if (direct) return direct;

  const linkedinArray = row.profile_linkedin_url_array;
  if (linkedinArray) {
    try {
      const parsed = JSON.parse(linkedinArray);
      if (Array.isArray(parsed) && typeof parsed[0] === "string") {
        return parsed[0];
      }
    } catch {
      // ignore malformed JSON arrays
    }
  }

  return null;
}

function formatLocation(city?: string, state?: string): string {
  const normalizedCity = city?.trim();
  const normalizedState = state?.trim();

  if (normalizedCity && normalizedState) {
    return `${titleCase(normalizedCity)}, ${titleCase(normalizedState)}`;
  }
  if (normalizedCity) return `${titleCase(normalizedCity)}, India`;
  if (normalizedState) return `${titleCase(normalizedState)}, India`;
  return "India";
}

export function deriveCourseInterest(title?: string, department?: string): string {
  const normalizedTitle = (title || "").toLowerCase();
  const normalizedDepartment = (department || "").toLowerCase();

  if (
    normalizedTitle.includes("machine learning") ||
    normalizedTitle.includes("artificial intelligence") ||
    normalizedTitle.includes(" ai ")
  ) {
    return "AI / Machine Learning course";
  }
  if (normalizedTitle.includes("data") || normalizedDepartment.includes("data")) {
    return "Data Science / Analytics course";
  }
  if (
    normalizedTitle.includes("software") ||
    normalizedTitle.includes("developer") ||
    normalizedDepartment.includes("engineering")
  ) {
    return "Full Stack / Software Development training";
  }
  if (normalizedTitle.includes("cloud") || normalizedTitle.includes("devops")) {
    return "Cloud Computing / DevOps training";
  }
  if (normalizedTitle.includes("cyber") || normalizedTitle.includes("security")) {
    return "Cyber Security course";
  }
  if (normalizedTitle.includes("marketing") || normalizedDepartment.includes("marketing")) {
    return "Digital Marketing course";
  }
  if (
    normalizedTitle.includes("intern") ||
    normalizedTitle.includes("trainee") ||
    normalizedTitle.includes("graduate")
  ) {
    return "Job-oriented IT training / placement program";
  }

  return "IT skills upskilling and career development";
}

export function detectCsvFormat(headers: string[]): CsvFormat {
  const normalizedHeaders = headers.map((header) => header.trim().toLowerCase());

  if (IT_TRAINING_HEADERS.every((header) => normalizedHeaders.includes(header))) {
    return "it_training_leads";
  }

  if (normalizedHeaders.includes("name") && normalizedHeaders.includes("location")) {
    return "prospectos";
  }

  return "prospectos";
}

export function mapItTrainingLeadsRow(row: Record<string, string>): Record<string, string> {
  const jobTitle = row.prospect_job_title?.trim() || "Professional";
  const company = row.prospect_company_name?.trim() || row.business_name?.trim() || "";
  const department =
    row.profile_job_department_main?.trim() || row.profile_job_department?.trim() || "";
  const seniority =
    row.profile_job_level_main?.trim() || row.profile_job_seniority_level?.trim() || "";

  const notes = [
    company ? `Company: ${company}` : "",
    row.business_number_of_employees_range
      ? `Employees: ${row.business_number_of_employees_range}`
      : "",
    row.business_yearly_revenue_range ? `Revenue: ${row.business_yearly_revenue_range}` : "",
    row.business_naics_description ? `Industry: ${row.business_naics_description}` : "",
    seniority ? `Seniority: ${seniority}` : "",
    row.prospect_id ? `Prospect ID: ${row.prospect_id}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  return {
    name: row.prospect_full_name?.trim() || "",
    email: row.contact_professions_email?.trim() || "",
    phone: row.contact_mobile_phone?.trim() || "",
    location: formatLocation(row.profile_city, row.profile_region_name),
    currentStatus: company ? `${jobTitle} at ${company}` : jobTitle,
    whatTheyAreLookingFor: deriveCourseInterest(jobTitle, department),
    linkedinUrl: pickLinkedIn(row) || "",
    source: "it_training_leads_india",
    notes,
    company,
    title: jobTitle,
    industry: row.business_naics_description?.trim() || department || "",
  };
}

export function normalizeImportRows(rows: Record<string, string>[]): {
  format: CsvFormat;
  rows: Record<string, string>[];
} {
  if (rows.length === 0) {
    return { format: "prospectos", rows };
  }

  const format = detectCsvFormat(Object.keys(rows[0]));
  if (format === "it_training_leads") {
    return { format, rows: rows.map(mapItTrainingLeadsRow) };
  }

  return { format, rows };
}
