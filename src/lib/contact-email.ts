import contactConfirmationTemplate from "@/emails/.generated/contact-confirmation.html?raw";
import {
  formatGuestEstimate,
  type SanitizedContactEnquiry,
} from "@/lib/contact";
import {
  formatContactConfirmationHtml,
  formatContactConfirmationText,
} from "@/lib/email-template";
import { type Logger, serializeError } from "@/lib/logger";
import { SITE } from "@/lib/site";

export interface SendContactEmailsOptions {
  emailBinding: SendEmail;
  fromEmail: string;
  toEmail: string;
  siteUrl: string;
  enquiry: SanitizedContactEnquiry;
  logger: Logger;
}

export interface SendContactEmailsResult {
  ok: true;
  confirmationMessageId?: string;
  copyMessageId?: string;
  copyFailed?: boolean;
  confirmationDurationMs: number;
  copyDurationMs: number;
}

export function getEmailDomain(address: string): string | undefined {
  const atIndex = address.lastIndexOf("@");
  return atIndex > -1 ? address.slice(atIndex + 1).toLowerCase() : undefined;
}

function formatMessageId(messageId: string): string {
  const trimmed = messageId.trim();
  return trimmed.startsWith("<") && trimmed.endsWith(">")
    ? trimmed
    : `<${trimmed}>`;
}

// biome-ignore lint/suspicious/noControlCharactersInRegex: intentionally stripping ASCII control chars from email headers
const CONTROL_CHARS_RE = /[\x00-\x1f\x7f]+/g;

export function sanitizeHeaderValue(value: string): string {
  return value.replace(CONTROL_CHARS_RE, " ").trim();
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function sendContactEnquiryEmails({
  emailBinding,
  fromEmail,
  toEmail,
  siteUrl,
  enquiry,
  logger,
}: SendContactEmailsOptions): Promise<SendContactEmailsResult | { ok: false }> {
  const guestsLine = formatGuestEstimate(enquiry.guests);
  const confirmationText = formatContactConfirmationText({
    name: enquiry.name,
    guestsLine,
    details: enquiry.details,
  });

  let confirmationHtml: string;
  try {
    confirmationHtml = formatContactConfirmationHtml(
      contactConfirmationTemplate,
      {
        name: enquiry.name,
        guestsLine,
        details: enquiry.details,
        siteUrl,
      },
    );
  } catch (error) {
    logger.error(
      "contact.email.render_failed",
      "Failed to format contact confirmation email",
      { error: serializeError(error) },
    );
    return { ok: false };
  }

  const headerName = sanitizeHeaderValue(enquiry.name);
  const subject = `${SITE.name} event enquiry — ${headerName}`;
  const entityRefId = crypto.randomUUID();
  const sender = { name: SITE.name, email: fromEmail };

  const buildEmail = (overrides: {
    to: string | { name: string; email: string };
    replyTo: { name: string; email: string };
    extraHeaders?: Record<string, string>;
  }) => ({
    from: sender,
    to: overrides.to,
    replyTo: overrides.replyTo,
    subject,
    headers: {
      "X-Entity-Ref-ID": entityRefId,
      ...overrides.extraHeaders,
    },
    text: confirmationText,
    html: confirmationHtml,
  });

  const emailStart = performance.now();
  let confirmationMessageId: string | undefined;
  let confirmationDurationMs = 0;

  try {
    const confirmationResult = await emailBinding.send(
      buildEmail({
        to: { name: headerName, email: enquiry.email },
        replyTo: sender,
      }),
    );
    confirmationMessageId = confirmationResult?.messageId;
    confirmationDurationMs = Math.round(performance.now() - emailStart);
  } catch (error) {
    logger.error("contact.email.send_failed", "Failed to send contact email", {
      step: "confirmation",
      fromEmail,
      recipientDomain: getEmailDomain(enquiry.email),
      durationMs: Math.round(performance.now() - emailStart),
      error: serializeError(error),
    });
    return { ok: false };
  }

  const threadMessageId = confirmationMessageId
    ? formatMessageId(confirmationMessageId)
    : undefined;

  const copyStart = performance.now();
  try {
    const copyResult = await emailBinding.send(
      buildEmail({
        to: toEmail,
        replyTo: { name: headerName, email: enquiry.email },
        extraHeaders: threadMessageId
          ? {
              "In-Reply-To": threadMessageId,
              References: threadMessageId,
            }
          : undefined,
      }),
    );

    return {
      ok: true,
      confirmationMessageId,
      copyMessageId: copyResult?.messageId,
      confirmationDurationMs,
      copyDurationMs: Math.round(performance.now() - copyStart),
    };
  } catch (error) {
    // Confirmation was already delivered to the guest; log loudly for owner
    // recovery without forcing a retry that would send duplicate confirmations.
    logger.error(
      "contact.email.copy_failed",
      "Guest confirmation sent, but owner copy failed",
      {
        step: "copy",
        fromEmail,
        recipientDomain: getEmailDomain(toEmail),
        confirmationMessageId,
        durationMs: Math.round(performance.now() - copyStart),
        error: serializeError(error),
      },
    );
    return {
      ok: true,
      confirmationMessageId,
      copyFailed: true,
      confirmationDurationMs,
      copyDurationMs: Math.round(performance.now() - copyStart),
    };
  }
}
