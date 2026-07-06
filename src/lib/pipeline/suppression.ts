import { prisma } from "@/lib/db/prisma";
import { normalizeEmail, normalizeLinkedIn, normalizePhone } from "@/lib/utils";

export interface SuppressionCheckInput {
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  unsubscribed?: boolean;
  doNotContact?: boolean;
}

export async function isSuppressed(input: SuppressionCheckInput): Promise<{
  blocked: boolean;
  reason?: string;
}> {
  if (input.unsubscribed) {
    return { blocked: true, reason: "Lead is unsubscribed" };
  }
  if (input.doNotContact) {
    return { blocked: true, reason: "Lead is marked Do Not Contact" };
  }

  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);
  const linkedin = normalizeLinkedIn(input.linkedinUrl);

  const suppression = await prisma.suppression.findFirst({
    where: {
      OR: [
        email ? { email } : undefined,
        phone ? { phone } : undefined,
        linkedin ? { linkedinUrl: linkedin } : undefined,
      ].filter(Boolean) as Array<{ email?: string; phone?: string; linkedinUrl?: string }>,
    },
  });

  if (suppression) {
    return { blocked: true, reason: suppression.reason };
  }

  return { blocked: false };
}

export async function addToSuppressionList(data: {
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  reason: string;
}) {
  return prisma.suppression.create({
    data: {
      email: normalizeEmail(data.email) || undefined,
      phone: normalizePhone(data.phone) || undefined,
      linkedinUrl: normalizeLinkedIn(data.linkedinUrl) || undefined,
      reason: data.reason,
    },
  });
}
