import { createElement } from "react";
import { render } from "react-email";
import {
  ContactConfirmationEmail,
  formatContactConfirmationText,
} from "@/emails/contact-confirmation";
import {
  formatGuestEstimate,
  type SanitizedContactEnquiry,
} from "@/lib/contact";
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

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ");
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

  const confirmationHtml = await render(
    createElement(ContactConfirmationEmail, {
      name: enquiry.name,
      guestsLine,
      details: enquiry.details,
      siteUrl,
    }),
  );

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

  let step: "confirmation" | "copy" = "confirmation";
  const emailStart = performance.now();

  try {
    const confirmationResult = await emailBinding.send(
      buildEmail({
        to: { name: headerName, email: enquiry.email },
        replyTo: sender,
      }),
    );
    const confirmationMessageId = confirmationResult?.messageId;
    const confirmationDurationMs = Math.round(performance.now() - emailStart);

    const threadMessageId = confirmationMessageId
      ? formatMessageId(confirmationMessageId)
      : undefined;

    step = "copy";
    const copyStart = performance.now();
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
    logger.error("contact.email.send_failed", "Failed to send contact email", {
      step,
      fromEmail,
      recipientDomain:
        step === "copy"
          ? getEmailDomain(toEmail)
          : getEmailDomain(enquiry.email),
      durationMs: Math.round(performance.now() - emailStart),
      error: serializeError(error),
    });
    return { ok: false };
  }
}
