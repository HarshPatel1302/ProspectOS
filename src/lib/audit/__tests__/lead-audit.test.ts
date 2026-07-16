import { describe, expect, it } from "vitest";
import { runLeadAudit } from "@/lib/audit/lead-audit";

describe("lead-audit", () => {
  it("returns audit structure with no duplicate emails", async () => {
    const report = await runLeadAudit();
    expect(report.totalLeads).toBeGreaterThan(0);
    expect(report.duplicateEmails).toEqual([]);
    expect(report.duplicateKeyCollisions).toEqual([]);
    expect(report.followUpTasks.pending).toBeGreaterThan(0);
  });
});
