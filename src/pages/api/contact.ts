import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { createElement } from "react";
import { render } from "react-email";
import { ContactConfirmationEmail } from "@/emails/contact-confirmation";
import { ContactEnquiryEmail } from "@/emails/contact-enquiry";
import { logger as rootLogger, serializeError } from "@/lib/logger";

export const prerender = false;

interface ContactEnv {
  EMAIL?: SendEmail;
  SITE_URL?: string;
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

function getEmailDomain(address: string): string | undefined {
  const atIndex = address.lastIndexOf("@");
  return atIndex > -1 ? address.slice(atIndex + 1).toLowerCase() : undefined;
}

function formatMessageId(messageId: string): string {
  const trimmed = messageId.trim();
  return trimmed.startsWith("<") && trimmed.endsWith(">")
    ? trimmed
    : `<${trimmed}>`;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const cfEnv = env as unknown as ContactEnv;
  const log = (locals.logger ?? rootLogger).child({ component: "contact_api" });

  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch (error) {
    log.warn(
      "contact.payload.invalid",
      "Failed to parse contact JSON payload",
      {
        error: serializeError(error),
      },
    );
    return json({ error: "Invalid request payload." }, 400);
  }

  // Silently ignore bot submissions that fill the honeypot field.
  if (
    typeof payload.website === "string" &&
    payload.website.trim().length > 0
  ) {
    log.info("contact.honeypot.triggered", "Ignored honeypot submission");
    return json({ ok: true });
  }

  const turnstileToken =
    typeof payload.turnstileToken === "string"
      ? payload.turnstileToken.trim()
      : "";

  if (!cfEnv.TURNSTILE_SECRET_KEY) {
    log.error(
      "contact.config.missing",
      "TURNSTILE_SECRET_KEY is not configured",
      { missingVar: "TURNSTILE_SECRET_KEY" },
    );
    return json(
      {
        error:
          "Verification service is not configured. Please try again later.",
      },
      500,
    );
  }

  if (!turnstileToken) {
    log.warn("contact.turnstile.missing", "Missing Turnstile token");
    return json(
      { error: "Please complete the verification check and try again." },
      400,
    );
  }

  const verifyBody = new URLSearchParams({
    secret: cfEnv.TURNSTILE_SECRET_KEY,
    response: turnstileToken,
  });
  const remoteIp = request.headers.get("CF-Connecting-IP");
  if (remoteIp) {
    verifyBody.set("remoteip", remoteIp);
  }

  let verifyResult: TurnstileVerifyResponse;
  const verifyStart = performance.now();
  try {
    const verifyRes = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: verifyBody,
      },
    );
    if (!verifyRes.ok) {
      log.error(
        "contact.turnstile.http_error",
        "Turnstile siteverify returned non-OK status",
        {
          httpStatus: verifyRes.status,
          durationMs: Math.round(performance.now() - verifyStart),
        },
      );
      return json(
        { error: "Verification check failed. Please try again." },
        502,
      );
    }
    verifyResult = (await verifyRes.json()) as TurnstileVerifyResponse;
  } catch (error) {
    log.error(
      "contact.turnstile.fetch_failed",
      "Turnstile verification request failed",
      {
        durationMs: Math.round(performance.now() - verifyStart),
        error: serializeError(error),
      },
    );
    return json({ error: "Verification check failed. Please try again." }, 502);
  }

  if (!verifyResult.success) {
    log.warn("contact.turnstile.rejected", "Turnstile verification rejected", {
      errorCodes: verifyResult["error-codes"] ?? [],
      durationMs: Math.round(performance.now() - verifyStart),
    });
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
    log.warn("contact.validation.failed", "Invalid name field", {
      field: "name",
      length: name.length,
    });
    return json({ error: "Please enter your full name." }, 400);
  }
  if (!email || email.length > 320 || !EMAIL_RE.test(email)) {
    log.warn("contact.validation.failed", "Invalid email field", {
      field: "email",
      length: email.length,
    });
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (!details || details.length > 10_000) {
    log.warn("contact.validation.failed", "Invalid details field", {
      field: "details",
      length: details.length,
    });
    return json(
      {
        error:
          "Please include some details about your event and approximate dates.",
      },
      400,
    );
  }

  if (!cfEnv.EMAIL) {
    log.error("contact.config.missing", "EMAIL binding is not configured", {
      missingBinding: "EMAIL",
    });
    return json(
      {
        error:
          "Something went wrong while sending your enquiry. Please try again later.",
      },
      500,
    );
  }

  const toEmail = cfEnv.CONTACT_TO_EMAIL ?? "will.bradshaw50@gmail.com";
  const fromEmail =
    cfEnv.CONTACT_FROM_EMAIL ?? "enquires@valleyfieldnewnorfolk.com.au";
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

  const siteUrl = cfEnv.SITE_URL ?? "https://valleyfieldnewnorfolk.com.au";

  const [enquiryHtml, confirmationHtml] = await Promise.all([
    render(
      createElement(ContactEnquiryEmail, {
        name,
        email,
        guestsLine,
        details,
        siteUrl,
      }),
    ),
    render(
      createElement(ContactConfirmationEmail, {
        name,
        guestsLine,
        details,
        siteUrl,
      }),
    ),
  ]);

  let step: "confirmation" | "enquiry" = "confirmation";
  const emailStart = performance.now();
  let enquiryDurationMs = 0;
  let confirmationDurationMs = 0;
  let enquiryMessageId: string | undefined;
  let confirmationMessageId: string | undefined;

  const headerName = name.replace(/[\r\n]+/g, " ");
  const subject = `Valleyfield event enquiry — ${headerName}`;

  try {
    const confirmationResult = await cfEnv.EMAIL.send({
      from: { name: "Valleyfield", email: fromEmail },
      to: { name: headerName, email },
      replyTo: { name: "Valleyfield", email: fromEmail },
      subject,
      text: confirmationText,
      html: confirmationHtml,
    });
    confirmationMessageId = confirmationResult?.messageId;
    confirmationDurationMs = Math.round(performance.now() - emailStart);

    const threadMessageId = confirmationMessageId
      ? formatMessageId(confirmationMessageId)
      : undefined;

    step = "enquiry";
    const enquiryStart = performance.now();
    const enquiryResult = await cfEnv.EMAIL.send({
      from: {
        name: `${headerName} (via Valleyfield contact form)`,
        email: fromEmail,
      },
      to: toEmail,
      replyTo: { name: headerName, email },
      subject,
      ...(threadMessageId
        ? {
            headers: {
              "In-Reply-To": threadMessageId,
              References: threadMessageId,
            },
          }
        : {}),
      text: enquiryText,
      html: enquiryHtml,
    });
    enquiryMessageId = enquiryResult?.messageId;
    enquiryDurationMs = Math.round(performance.now() - enquiryStart);
  } catch (error) {
    log.error("contact.email.send_failed", "Failed to send contact email", {
      step,
      fromEmail,
      recipientDomain:
        step === "enquiry" ? getEmailDomain(toEmail) : getEmailDomain(email),
      durationMs: Math.round(performance.now() - emailStart),
      error: serializeError(error),
    });
    return json(
      {
        error:
          "Something went wrong while sending your enquiry. Please try again later.",
      },
      500,
    );
  }

  log.info("contact.submitted", "Contact enquiry and confirmation sent", {
    guests,
    detailsLength: details.length,
    recipientDomain: getEmailDomain(email),
    enquiryMessageId,
    confirmationMessageId,
    enquiryDurationMs,
    confirmationDurationMs,
  });

  return json({ ok: true });
};

export const ALL: APIRoute = () => json({ error: "Method not allowed." }, 405);
