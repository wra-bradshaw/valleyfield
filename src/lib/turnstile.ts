import { HTTP_STATUS } from "./http";
import { type Logger, serializeError } from "./logger";
import { TURNSTILE_VERIFY_URL } from "./turnstile-config";

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

export type TurnstileVerificationResult =
  | { ok: true }
  | {
      ok: false;
      status: typeof HTTP_STATUS.BAD_REQUEST | typeof HTTP_STATUS.BAD_GATEWAY;
      error: string;
    };

export interface VerifyTurnstileOptions {
  token: string;
  secretKey: string;
  remoteIp: string | null;
  logger: Logger;
  failureMessage: string;
}

export async function verifyTurnstileToken({
  token,
  secretKey,
  remoteIp,
  logger,
  failureMessage,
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
      return {
        ok: false,
        status: HTTP_STATUS.BAD_GATEWAY,
        error: failureMessage,
      };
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
    return {
      ok: false,
      status: HTTP_STATUS.BAD_GATEWAY,
      error: failureMessage,
    };
  }

  if (!verifyResult.success) {
    logger.warn("turnstile.rejected", "Turnstile verification rejected", {
      errorCodes: verifyResult["error-codes"] ?? [],
      durationMs: Math.round(performance.now() - verifyStart),
    });
    return {
      ok: false,
      status: HTTP_STATUS.BAD_REQUEST,
      error: failureMessage,
    };
  }

  return { ok: true };
}
