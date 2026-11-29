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
  confirmationMessageId?: string;
  ownerMessageId?: string;
  confirmationDurationMs: number;
  ownerDurationMs: number;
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

  // Send the guest confirmation first so we have its Cloudflare-assigned
  // Message-ID. Gmail only threads an owner's reply onto the guest's
  // confirmation if the reply's References header contains the confirmation's
  // own Message-ID (not a missing sibling parent).
  const confirmationStart = performance.now();
  let confirmationMessageId: string | undefined;
  let confirmationDurationMs = 0;

  try {
    const confirmationResult = await emailBinding.send({
      from: sender,
      to: { name: headerName, email: enquiry.email },
      replyTo: sender,
      subject,
      headers: {
        "X-Entity-Ref-ID": entityRefId,
      },
      text: confirmationText,
      html: confirmationHtml,
    });
    confirmationMessageId = confirmationResult?.messageId;
    confirmationDurationMs = Math.round(performance.now() - confirmationStart);
  } catch (error) {
    logger.error(
      "contact.email.send_failed",
      "Failed to send guest confirmation email",
      {
        step: "confirmation",
        fromEmail,
        recipientDomain: getEmailDomain(enquiry.email),
        durationMs: Math.round(performance.now() - confirmationStart),
        error: serializeError(error),
      },
    );
    return { ok: false };
  }

  const threadMessageId = confirmationMessageId
    ? formatMessageId(confirmationMessageId)
    : undefined;

  const ownerStart = performance.now();
  try {
    const ownerResult = await emailBinding.send({
      from: sender,
      to: toEmail,
      replyTo: { name: headerName, email: enquiry.email },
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
      text: ownerText,
      html: ownerHtml,
    });

    return {
      ok: true,
      confirmationMessageId,
      ownerMessageId: ownerResult?.messageId,
      confirmationDurationMs,
      ownerDurationMs: Math.round(performance.now() - ownerStart),
    };
  } catch (error) {
    logger.error(
      "contact.email.send_failed",
      "Failed to send owner enquiry email",
      {
        step: "owner",
        fromEmail,
        recipientDomain: getEmailDomain(toEmail),
        confirmationMessageId,
        durationMs: Math.round(performance.now() - ownerStart),
        error: serializeError(error),
      },
    );
    return { ok: false };
  }
}
