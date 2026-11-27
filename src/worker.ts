interface EmailAddress {
  email: string;
  name?: string;
}

interface EmailSendPayload {
  from: string | EmailAddress;
  to: string | EmailAddress | Array<string | EmailAddress>;
  replyTo?: string | EmailAddress;
  subject: string;
  text: string;
  html?: string;
}

interface SendEmailBinding {
  send(message: EmailSendPayload): Promise<void>;
}

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  EMAIL: SendEmailBinding;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  details?: unknown;
  guests?: unknown;
  website?: unknown;
  turnstileToken?: unknown;
}

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return json({ error: "Invalid request payload." }, 400);
  }

  // Silently ignore bot submissions that fill the honeypot field.
  if (
    typeof payload.website === "string" &&
    payload.website.trim().length > 0
  ) {
    return json({ ok: true });
  }

  const turnstileToken =
    typeof payload.turnstileToken === "string"
      ? payload.turnstileToken.trim()
      : "";

  if (!env.TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY is not configured.");
    return json(
      {
        error:
          "Verification service is not configured. Please try again later.",
      },
      500,
    );
  }

  if (!turnstileToken) {
    return json(
      { error: "Please complete the verification check and try again." },
      400,
    );
  }

  const verifyBody = new URLSearchParams({
    secret: env.TURNSTILE_SECRET_KEY,
    response: turnstileToken,
  });
  const remoteIp = request.headers.get("CF-Connecting-IP");
  if (remoteIp) {
    verifyBody.set("remoteip", remoteIp);
  }

  let verifyResult: TurnstileVerifyResponse;
  try {
    const verifyRes = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: verifyBody,
      },
    );
    verifyResult = (await verifyRes.json()) as TurnstileVerifyResponse;
  } catch (error) {
    console.error("Turnstile verification request failed:", error);
    return json({ error: "Verification check failed. Please try again." }, 502);
  }

  if (!verifyResult.success) {
    console.warn(
      "Turnstile verification rejected:",
      verifyResult["error-codes"],
    );
    return json({ error: "Verification check failed. Please try again." }, 400);
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const details =
    typeof payload.details === "string" ? payload.details.trim() : "";
  const guests =
    typeof payload.guests === "number" && Number.isFinite(payload.guests)
      ? Math.round(payload.guests)
      : null;

  if (!name || name.length > 200) {
    return json({ error: "Please enter your full name." }, 400);
  }
  if (!email || email.length > 320 || !EMAIL_RE.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (!details || details.length > 10_000) {
    return json(
      {
        error:
          "Please include some details about your event and approximate dates.",
      },
      400,
    );
  }

  const toEmail = env.CONTACT_TO_EMAIL ?? "will.bradshaw50@gmail.com";
  const fromEmail =
    env.CONTACT_FROM_EMAIL ?? "enquiries@valleyfieldnewnorfolk.com.au";
  const guestsLine =
    guests !== null ? `Around ${guests} guests` : "Not specified";

  const enquiryText = [
    "New event enquiry from valleyfieldnewnorfolk.com.au",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Rough guest estimate: ${guestsLine}`,
    "",
    "Event details:",
    details,
  ].join("\n");

  const enquiryHtml = [
    "<p>New event enquiry from Valleyfield:</p>",
    `<p><strong>Name:</strong> ${escapeHtml(name)}<br>`,
    `<strong>Email:</strong> ${escapeHtml(email)}<br>`,
    `<strong>Rough guest estimate:</strong> ${escapeHtml(guestsLine)}</p>`,
    `<p><strong>Event details:</strong><br>${escapeHtml(details).replaceAll("\n", "<br>")}</p>`,
  ].join("\n");

  const confirmationText = [
    `Hi ${name},`,
    "",
    "Thank you for getting in touch about hosting an event at Valleyfield.",
    "We have received your enquiry and you can expect to receive a response in the coming weeks.",
    "",
    "Summary of your enquiry:",
    `Rough guest estimate: ${guestsLine}`,
    "",
    details,
    "",
    "Valleyfield",
    "120 Hamilton Road, New Norfolk, Tasmania, Australia 7140",
    "Visits by appointment only.",
  ].join("\n");

  const confirmationHtml = [
    `<p>Hi ${escapeHtml(name)},</p>`,
    "<p>Thank you for getting in touch about hosting an event at Valleyfield. We have received your enquiry and you can expect to receive a response in the coming weeks.</p>",
    `<p><strong>Rough guest estimate:</strong> ${escapeHtml(guestsLine)}</p>`,
    `<p><strong>Your message:</strong><br>${escapeHtml(details).replaceAll("\n", "<br>")}</p>`,
    "<p>Valleyfield<br>120 Hamilton Road, New Norfolk, Tasmania, Australia 7140<br>Visits by appointment only.</p>",
  ].join("\n");

  try {
    await env.EMAIL.send({
      from: { name: "Valleyfield Enquiries", email: fromEmail },
      to: [{ email: toEmail }],
      replyTo: { name, email },
      subject: `Valleyfield event enquiry from ${name}`,
      text: enquiryText,
      html: enquiryHtml,
    });

    await env.EMAIL.send({
      from: { name: "Valleyfield", email: fromEmail },
      to: [{ name, email }],
      replyTo: { name: "Valleyfield", email: toEmail },
      subject: "We have received your Valleyfield enquiry",
      text: confirmationText,
      html: confirmationHtml,
    });
  } catch (error) {
    console.error("Failed to send contact enquiry email:", error);
    return json(
      {
        error:
          "Something went wrong while sending your enquiry. Please try again later.",
      },
      500,
    );
  }

  return json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method === "POST") {
        return handleContact(request, env);
      }
      return json({ error: "Method not allowed." }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
