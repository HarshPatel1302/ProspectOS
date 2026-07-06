import { describe, expect, it } from "vitest";
import { buildTallyNotes, parseTallyWebhook } from "@/lib/integrations/tally";

describe("tally webhook parser", () => {
  it("maps form fields to a real lead shape", () => {
    const { raw, meta } = parseTallyWebhook({
      eventType: "FORM_RESPONSE",
      data: {
        responseId: "resp_123",
        formId: "form_abc",
        formName: "Free IT Career Counselling - NDMSK",
        fields: [
          { label: "Full Name", value: "Rahul Sharma" },
          { label: "WhatsApp Number", value: "+919876543210" },
          { label: "Email ID", value: "rahul@gmail.com" },
          { label: "City", value: "Kharghar" },
          { label: "State", value: "Navi Mumbai" },
          { label: "Qualification", value: "BCA final year" },
          { label: "Are you a student, fresher, working professional, or job seeker?", value: "Fresher" },
          { label: "Which course are you interested in?", value: "Full Stack Development" },
          { label: "Do you know coding?", value: "Basic" },
          { label: "Are you looking for a job in the next 3–6 months?", value: "Yes, within 3 months" },
          { label: "Do you want a free counselling call?", value: "Yes" },
          { label: "Preferred call time", value: "Evening 6-8 PM" },
        ],
      },
    });

    expect(raw.name).toBe("Rahul Sharma");
    expect(raw.phone).toBe("+919876543210");
    expect(raw.email).toBe("rahul@gmail.com");
    expect(raw.location).toBe("Kharghar, Navi Mumbai");
    expect(raw.source).toBe("tally_form");
    expect(raw.sourceUrl).toContain("tally.so");
    expect(buildTallyNotes(meta)).toContain("Preferred call time");
  });
});
