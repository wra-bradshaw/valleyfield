import type { APIRoute } from "astro";
import {
  CONTACT_MESSAGES,
  type ContactApiResponse,
  getFirstContactValidationError,
  parseContactPayload,
} from "@/lib/contact";
import { getEmailDomain, sendContactEnquiryEmails } from "@/lib/contact-email";
import { getOptionalEnvString, getRuntimeEnv } from "@/lib/env";
import {
  HTTP_STATUS,
  jsonResponse,
  methodNotAllowedResponse,
} from "@/lib/http";
import { logger as rootLogger, serializeError } from "@/lib/logger";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const prerender = false;

function contactError(error: string, status: number): Response {
  return jsonResponse<ContactApiResponse>({ ok: false, error }, status);
}

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv = getRuntimeEnv();
  const log = (locals.logger ?? rootLogger).child({ component: "contact_api" });

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch (error) {
    log.warn(
      "contact.payload.invalid",
      "Failed to parse contact JSON payload",
      {
        error: serializeError(error),
      },
    );
    return contactError(
      CONTACT_MESSAGES.invalidPayload,
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const { honeypotTriggered, turnstileToken, enquiry } =
    parseContactPayload(rawPayload);

  // Silently ignore bot submissions that fill the honeypot field.
  if (honeypotTriggered) {
    log.info("contact.honeypot.triggered", "Ignored honeypot submission");
    return jsonResponse<ContactApiResponse>({ ok: true });
  }

  const turnstileSecretKey = getOptionalEnvString(
    runtimeEnv,
    "TURNSTILE_SECRET_KEY",
  );
  if (!turnstileSecretKey) {
    log.error(
      "contact.config.missing",
      "TURNSTILE_SECRET_KEY is not configured",
      { missingVar: "TURNSTILE_SECRET_KEY" },
    );
    return contactError(
      CONTACT_MESSAGES.turnstileUnconfigured,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  if (!turnstileToken) {
    log.warn("contact.turnstile.missing", "Missing Turnstile token");
    return contactError(
      CONTACT_MESSAGES.missingTurnstile,
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const turnstileResult = await verifyTurnstileToken({
    token: turnstileToken,
    secretKey: turnstileSecretKey,
    remoteIp: request.headers.get("CF-Connecting-IP"),
    logger: log,
  });
  if (!turnstileResult.ok) {
    const status =
      turnstileResult.reason === "upstream_error"
        ? HTTP_STATUS.BAD_GATEWAY
        : HTTP_STATUS.BAD_REQUEST;
    return contactError(CONTACT_MESSAGES.turnstileFailed, status);
  }

  const validationFailure = getFirstContactValidationError(enquiry);
  if (validationFailure) {
    log.warn(
      "contact.validation.failed",
      `Invalid ${validationFailure.field} field`,
      {
        field: validationFailure.field,
        length: validationFailure.length,
      },
    );
    return contactError(validationFailure.message, HTTP_STATUS.BAD_REQUEST);
  }

  const toEmail = getOptionalEnvString(runtimeEnv, "CONTACT_TO_EMAIL");
  const fromEmail = getOptionalEnvString(runtimeEnv, "CONTACT_FROM_EMAIL");
  const siteUrl = getOptionalEnvString(runtimeEnv, "SITE_URL");

  if (!runtimeEnv.EMAIL || !toEmail || !fromEmail || !siteUrl) {
    log.error(
      "contact.config.missing",
      "Required email binding or runtime vars are not configured",
      {
        missingEmailBinding: !runtimeEnv.EMAIL,
        missingToEmail: !toEmail,
        missingFromEmail: !fromEmail,
        missingSiteUrl: !siteUrl,
      },
    );
    return contactError(
      CONTACT_MESSAGES.sendFailed,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  const sendResult = await sendContactEnquiryEmails({
    emailBinding: runtimeEnv.EMAIL,
    fromEmail,
    toEmail,
    siteUrl,
    enquiry,
    logger: log,
  });

  if (!sendResult.ok) {
    return contactError(
      CONTACT_MESSAGES.sendFailed,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  log.info("contact.submitted", "Contact confirmation emails sent", {
    guests: enquiry.guests,
    detailsLength: enquiry.details.length,
    recipientDomain: getEmailDomain(enquiry.email),
    confirmationMessageId: sendResult.confirmationMessageId,
    copyMessageId: sendResult.copyMessageId,
    confirmationDurationMs: sendResult.confirmationDurationMs,
    copyDurationMs: sendResult.copyDurationMs,
  });

  return jsonResponse<ContactApiResponse>({ ok: true });
};

export const ALL: APIRoute = () => methodNotAllowedResponse();
