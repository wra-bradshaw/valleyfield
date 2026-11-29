import type { APIRoute } from "astro";
import {
  CONTACT_MAX_BODY_BYTES,
  CONTACT_MESSAGES,
  type ContactApiResponse,
  getFirstContactValidationError,
  parseContactPayload,
} from "@/lib/contact";
import { logger as rootLogger, serializeError } from "@/lib/logger";
import {
  getEmailDomain,
  sendContactEnquiryEmails,
} from "@/lib/server/contact-email";
import { getOptionalEnvString, getRuntimeEnv } from "@/lib/server/env";
import {
  HTTP_STATUS,
  isValidHttpUrl,
  jsonResponse,
  methodNotAllowedResponse,
  readBoundedJsonBody,
} from "@/lib/server/http";
import { verifyTurnstileToken } from "@/lib/server/turnstile";
import { TURNSTILE_MAX_TOKEN_LENGTH } from "@/lib/turnstile-config";

export const prerender = false;

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

function contactError(error: string, status: number): Response {
  return jsonResponse<ContactApiResponse>({ ok: false, error }, status);
}

export const POST: APIRoute = async ({ request, url, locals }) => {
  const runtimeEnv = getRuntimeEnv();
  const log = (locals.logger ?? rootLogger).child({ component: "contact_api" });

  const bodyResult = await readBoundedJsonBody(request, CONTACT_MAX_BODY_BYTES);
  if (!bodyResult.ok) {
    if (bodyResult.reason === "too_large") {
      log.warn(
        "contact.payload.too_large",
        "Contact payload exceeded size cap",
      );
      return contactError(
        CONTACT_MESSAGES.payloadTooLarge,
        HTTP_STATUS.PAYLOAD_TOO_LARGE,
      );
    }
    log.warn(
      "contact.payload.invalid",
      "Failed to parse contact JSON payload",
      {
        error: serializeError(bodyResult.error),
      },
    );
    return contactError(
      CONTACT_MESSAGES.invalidPayload,
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const { honeypotTriggered, turnstileToken, enquiry } = parseContactPayload(
    bodyResult.value,
  );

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

  const toEmail = getOptionalEnvString(runtimeEnv, "CONTACT_TO_EMAIL");
  const fromEmail = getOptionalEnvString(runtimeEnv, "CONTACT_FROM_EMAIL");
  const siteUrl = getOptionalEnvString(runtimeEnv, "SITE_URL");

  if (
    !runtimeEnv.EMAIL ||
    !toEmail ||
    !fromEmail ||
    !siteUrl ||
    !isValidHttpUrl(siteUrl)
  ) {
    log.error(
      "contact.config.missing",
      "Required email binding or runtime vars are not configured",
      {
        missingEmailBinding: !runtimeEnv.EMAIL,
        missingToEmail: !toEmail,
        missingFromEmail: !fromEmail,
        invalidSiteUrl: !siteUrl || !isValidHttpUrl(siteUrl),
      },
    );
    return contactError(
      CONTACT_MESSAGES.sendFailed,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  if (!turnstileToken || turnstileToken.length > TURNSTILE_MAX_TOKEN_LENGTH) {
    log.warn(
      "contact.turnstile.missing",
      "Missing or oversized Turnstile token",
    );
    return contactError(
      CONTACT_MESSAGES.missingTurnstile,
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const expectedHostname = LOCAL_HOSTNAMES.has(url.hostname)
    ? undefined
    : url.hostname;

  const turnstileResult = await verifyTurnstileToken({
    token: turnstileToken,
    secretKey: turnstileSecretKey,
    remoteIp: request.headers.get("CF-Connecting-IP"),
    expectedHostname,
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

  log.info("contact.submitted", "Contact enquiry emails processed", {
    guests: enquiry.guests,
    detailsLength: enquiry.details.length,
    recipientDomain: getEmailDomain(enquiry.email),
    ownerMessageId: sendResult.ownerMessageId,
    confirmationMessageId: sendResult.confirmationMessageId,
    confirmationFailed: sendResult.confirmationFailed ?? false,
    ownerDurationMs: sendResult.ownerDurationMs,
    confirmationDurationMs: sendResult.confirmationDurationMs,
  });

  return jsonResponse<ContactApiResponse>({ ok: true });
};

export const ALL: APIRoute = () => methodNotAllowedResponse(["POST"]);
