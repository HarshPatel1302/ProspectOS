export async function sendTelegramAlert(message: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        disable_web_page_preview: true,
      }),
    });
  } catch {
    // non-blocking
  }
}

export function formatHotLeadAlert(lead: {
  name: string;
  phone?: string | null;
  aiScore?: number | null;
  courseName?: string | null;
}): string {
  const lines = [
    "🔥 Hot lead — ProspectOS",
    `Name: ${lead.name}`,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.aiScore != null ? `Score: ${lead.aiScore}/10` : null,
    lead.courseName ? `Course: ${lead.courseName}` : null,
    "Open CRM to call or WhatsApp now.",
  ].filter(Boolean);
  return lines.join("\n");
}
