import { defineMiddleware } from "astro:middleware";
import { logger, serializeError } from "@/lib/logger";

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

    const fields = {
      status: response.status,
      durationMs,
    };

    if (response.status >= 500) {
      requestLogger.error(
        "http.request",
        `${request.method} ${url.pathname} -> ${response.status}`,
        fields,
      );
    } else if (response.status >= 400) {
      requestLogger.warn(
        "http.request",
        `${request.method} ${url.pathname} -> ${response.status}`,
        fields,
      );
    } else {
      requestLogger.info(
        "http.request",
        `${request.method} ${url.pathname} -> ${response.status}`,
        fields,
      );
    }

    return response;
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
