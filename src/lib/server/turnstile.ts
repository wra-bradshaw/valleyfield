import { type Logger, serializeError } from "../logger";
import {
  TURNSTILE_VERIFY_TIMEOUT_MS,
  TURNSTILE_VERIFY_URL,
} from "../turnstile-config";

interface TurnstileVerifyResponse {
  success: boolean;
  hostname?: string;
  "error-codes"?: string[];
}

export type TurnstileFailureReason = "rejected" | "upstream_error";

export type TurnstileVerificationResult =
  | { ok: true }
  | { ok: false; reason: TurnstileFailureReason };

export interface VerifyTurnstileOptions {
  token: string;
  secretKey: string;
  remoteIp: string | null;
  expectedHostname?: string;
  logger: Logger;
}

export async function verifyTurnstileToken({
  token,
  secretKey,
  remoteIp,
  expectedHostname,
  logger,
}: VerifyTurnstileOptions): Promise<TurnstileVerificationResult> {
  const verifyBody = new URLSearchParams({
    secret: secretKey,
    response: token,
  });
  if (remoteIp) {
    verifyBody.set("remoteip", remoteIp);
  }

  let verifyResult: TurnstileVerifyResponse;
  const verifyStart = performance.now();

  try {
    const verifyRes = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: verifyBody,
      signal: AbortSignal.timeout(TURNSTILE_VERIFY_TIMEOUT_MS),
    });
    if (!verifyRes.ok) {
      logger.error(
        "turnstile.http_error",
        "Turnstile siteverify returned non-OK status",
        {
          httpStatus: verifyRes.status,
          durationMs: Math.round(performance.now() - verifyStart),
        },
      );
      return { ok: false, reason: "upstream_error" };
    }
    verifyResult = (await verifyRes.json()) as TurnstileVerifyResponse;
  } catch (error) {
    logger.error(
      "turnstile.fetch_failed",
      "Turnstile verification request failed",
      {
        durationMs: Math.round(performance.now() - verifyStart),
        error: serializeError(error),
      },
    );
    return { ok: false, reason: "upstream_error" };
  }

  if (!verifyResult.success) {
    logger.warn("turnstile.rejected", "Turnstile verification rejected", {
      errorCodes: verifyResult["error-codes"] ?? [],
      durationMs: Math.round(performance.now() - verifyStart),
    });
    return { ok: false, reason: "rejected" };
  }

  if (
    expectedHostname &&
    verifyResult.hostname &&
    verifyResult.hostname.toLowerCase() !== expectedHostname.toLowerCase()
  ) {
    logger.warn(
      "turnstile.hostname_mismatch",
      "Turnstile verification hostname mismatch",
      {
        expectedHostname,
        actualHostname: verifyResult.hostname,
      },
    );
    return { ok: false, reason: "rejected" };
  }

  return { ok: true };
}
