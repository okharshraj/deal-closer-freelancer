import "server-only";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailResult {
  sent: boolean;
  providerId?: string;
  reason?: string;
}

/**
 * Transactional Email Abstraction (Resend).
 * Never claims an email was sent unless the provider confirms delivery acceptance.
 */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Deal Closer <noreply@dealcloser.example>";

  if (!apiKey || apiKey === "re_placeholder") {
    return {
      sent: false,
      reason: "Email provider (RESEND_API_KEY) is not configured in this environment.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: `Provider responded with HTTP ${res.status}.` };
    }

    const data = (await res.json()) as { id?: string };
    return { sent: true, providerId: data.id };
  } catch {
    return { sent: false, reason: "Network error while contacting email provider." };
  }
}
