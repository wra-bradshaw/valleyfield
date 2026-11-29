import { defineMiddleware } from "astro:middleware";
import {
  type Logger,
  type LogLevel,
  logger,
  serializeError,
} from "@/lib/logger";
import { HTTP_STATUS } from "@/lib/server/http";

const DYNAMIC_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
} as const;

function applySecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(DYNAMIC_SECURITY_HEADERS)) {
    if (!headers.has(name)) {
      headers.set(name, value);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function statusToLogLevel(status: number): LogLevel | null {
  if (status >= HTTP_STATUS.INTERNAL_SERVER_ERROR) return "error";
  if (status >= HTTP_STATUS.BAD_REQUEST) return "warn";
  return null;
}

function logHttpRequest(
  requestLogger: Logger,
  method: string,
  pathname: string,
  status: number,
  durationMs: number,
): void {
  const level = statusToLogLevel(status);
  if (!level) return;

  requestLogger[level]("http.request", `${method} ${pathname} -> ${status}`, {
    status,
    durationMs,
  });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, isPrerendered } = context;

  const cfRay = request.headers.get("cf-ray") ?? undefined;
  const requestId = cfRay ?? crypto.randomUUID();

  const requestLogger = logger.child({
    requestId,
    cfRay,
    method: request.method,
    path: url.pathname,
    country: request.headers.get("cf-ipcountry") ?? undefined,
  });

  context.locals.logger = requestLogger;

  // Avoid noisy build-time request logs while prerendering static pages.
  if (isPrerendered) {
    return next();
  }

  const startedAt = performance.now();

  try {
    const response = await next();
    const durationMs = Math.round(performance.now() - startedAt);
    logHttpRequest(
      requestLogger,
      request.method,
      url.pathname,
      response.status,
      durationMs,
    );
    return applySecurityHeaders(response);
  } catch (error) {
    const durationMs = Math.round(performance.now() - startedAt);
    requestLogger.error(
      "http.unhandled_error",
      `Unhandled error in ${request.method} ${url.pathname}`,
      {
        durationMs,
        error: serializeError(error),
      },
    );
    throw error;
  }
});
