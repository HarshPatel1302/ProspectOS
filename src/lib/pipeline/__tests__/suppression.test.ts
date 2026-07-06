import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    suppression: {
      findFirst: vi.fn(),
    },
  },
}));

import { isSuppressed } from "@/lib/pipeline/suppression";
import { prisma } from "@/lib/db/prisma";

describe("suppression check", () => {
  beforeEach(() => {
    vi.mocked(prisma.suppression.findFirst).mockReset();
  });

  it("blocks unsubscribed leads", async () => {
    const result = await isSuppressed({ unsubscribed: true });
    expect(result.blocked).toBe(true);
  });

  it("blocks leads on suppression list", async () => {
    vi.mocked(prisma.suppression.findFirst).mockResolvedValue({
      id: "1",
      email: "blocked@example.com",
      phone: null,
      linkedinUrl: null,
      reason: "Opt-out",
      createdAt: new Date(),
    });
    const result = await isSuppressed({ email: "blocked@example.com" });
    expect(result.blocked).toBe(true);
    expect(result.reason).toBe("Opt-out");
  });

  it("allows normal leads", async () => {
    vi.mocked(prisma.suppression.findFirst).mockResolvedValue(null);
    const result = await isSuppressed({ email: "ok@example.com" });
    expect(result.blocked).toBe(false);
  });
});
