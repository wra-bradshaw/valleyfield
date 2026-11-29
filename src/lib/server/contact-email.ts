import contactConfirmationTemplate from "@/emails/.generated/contact-confirmation.html?raw";
import contactOwnerTemplate from "@/emails/.generated/contact-owner.html?raw";
import {
  formatGuestEstimate,
  type SanitizedContactEnquiry,
} from "@/lib/contact";
import {
  formatContactConfirmationText,
  formatContactEmailHtml,
  formatContactOwnerText,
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
  ownerMessageId?: string;
  confirmationMessageId?: string;
  confirmationFailed?: boolean;
  ownerDurationMs: number;
  confirmationDurationMs: number;
}

export function getEmailDomain(address: string): string | undefined {
  const atIndex = address.lastIndexOf("@");
  return atIndex > -1 ? address.slice(atIndex + 1).toLowerCase() : undefined;
}

export function formatMessageId(messageId: string): string | undefined {
  const trimmed = messageId.trim();
  if (!trimmed) return undefined;
  return trimmed.startsWith("<") && trimmed.endsWith(">")
    ? trimmed
    : `<${trimmed}>`;
}

// biome-ignore lint/suspicious/noControlCharactersInRegex: intentionally stripping ASCII control chars from email headers
const CONTROL_CHARS_RE = /[\x00-\x1f\x7f]+/g;

export function sanitizeHeaderValue(value: string): string {
  return value.replace(CONTROL_CHARS_RE, " ").trim();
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
  const ownerText = formatContactOwnerText({
    name: enquiry.name,
    email: enquiry.email,
    guestsLine,
    details: enquiry.details,
  });
  const confirmationText = formatContactConfirmationText({
    name: enquiry.name,
    guestsLine,
    details: enquiry.details,
  });

  let ownerHtml: string;
  let confirmationHtml: string;
  try {
    const templateValues = {
      name: enquiry.name,
      email: enquiry.email,
      guestsLine,
      details: enquiry.details,
      siteUrl,
    };
    ownerHtml = formatContactEmailHtml(contactOwnerTemplate, templateValues);
    confirmationHtml = formatContactEmailHtml(
      contactConfirmationTemplate,
      templateValues,
    );
  } catch (error) {
    logger.error(
      "contact.email.render_failed",
      "Failed to format contact emails",
      { error: serializeError(error) },
    );
    return { ok: false };
  }

  const headerName = sanitizeHeaderValue(enquiry.name);
  const subject = `${SITE.name} event enquiry — ${headerName}`;
  const entityRefId = crypto.randomUUID();
  const sender = { name: SITE.name, email: fromEmail };

  // Deliver the owner notification first so an enquiry is never silently lost
  // while the guest is told to expect a reply.
  const ownerStart = performance.now();
  let ownerMessageId: string | undefined;
  let ownerDurationMs = 0;

  try {
    const ownerResult = await emailBinding.send({
      from: sender,
      to: toEmail,
      replyTo: { name: headerName, email: enquiry.email },
      subject,
      headers: {
        "X-Entity-Ref-ID": entityRefId,
      },
      text: ownerText,
      html: ownerHtml,
    });
    ownerMessageId = ownerResult?.messageId;
    ownerDurationMs = Math.round(performance.now() - ownerStart);
  } catch (error) {
    logger.error(
      "contact.email.send_failed",
      "Failed to send owner enquiry email",
      {
        step: "owner",
        fromEmail,
        recipientDomain: getEmailDomain(toEmail),
        durationMs: Math.round(performance.now() - ownerStart),
        error: serializeError(error),
      },
    );
    return { ok: false };
  }

  // Reference the owner notification Message-ID so when the owner replies to
  // their notification, the reply shares the same thread root as the guest's
  // confirmation email in Gmail and other RFC 5322 clients.
  const threadMessageId = ownerMessageId
    ? formatMessageId(ownerMessageId)
    : undefined;

  const confirmationStart = performance.now();
  try {
    const confirmationResult = await emailBinding.send({
      from: sender,
      to: { name: headerName, email: enquiry.email },
      replyTo: sender,
      subject,
      headers: {
        "X-Entity-Ref-ID": entityRefId,
        ...(threadMessageId
          ? {
              "In-Reply-To": threadMessageId,
              References: threadMessageId,
            }
          : {}),
      },
      text: confirmationText,
      html: confirmationHtml,
    });

    return {
      ok: true,
      ownerMessageId,
      confirmationMessageId: confirmationResult?.messageId,
      ownerDurationMs,
      confirmationDurationMs: Math.round(performance.now() - confirmationStart),
    };
  } catch (error) {
    // Owner already received the enquiry; log loudly without forcing a retry
    // that would send a duplicate enquiry to the owner's inbox.
    logger.error(
      "contact.email.confirmation_failed",
      "Owner enquiry delivered, but guest confirmation failed",
      {
        step: "confirmation",
        fromEmail,
        recipientDomain: getEmailDomain(enquiry.email),
        ownerMessageId,
        durationMs: Math.round(performance.now() - confirmationStart),
        error: serializeError(error),
      },
    );
    return {
      ok: true,
      ownerMessageId,
      confirmationFailed: true,
      ownerDurationMs,
      confirmationDurationMs: Math.round(performance.now() - confirmationStart),
    };
  }
}
