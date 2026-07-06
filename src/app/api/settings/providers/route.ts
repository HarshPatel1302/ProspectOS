import { NextResponse } from "next/server";
import { getProviderStatus } from "@/lib/providers/registry";

export async function GET() {
  return NextResponse.json({
    providers: getProviderStatus(),
    dailyEmailLimit: Number(process.env.DEFAULT_DAILY_EMAIL_LIMIT || 50),
    gmailSendingEnabled: process.env.GMAIL_SENDING_ENABLED === "true",
  });
}
