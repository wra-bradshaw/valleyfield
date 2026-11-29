export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  METHOD_NOT_ALLOWED: 405,
  PAYLOAD_TOO_LARGE: 413,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
} as const;

export function jsonResponse<T extends Record<string, unknown>>(
  body: T,
  status: number = HTTP_STATUS.OK,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function methodNotAllowedResponse(
  allowedMethods: readonly string[] = ["POST"],
): Response {
  return jsonResponse(
    { ok: false, error: "Method not allowed." },
    HTTP_STATUS.METHOD_NOT_ALLOWED,
    { Allow: allowedMethods.join(", ") },
  );
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export type BoundedJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: "too_large" }
  | { ok: false; reason: "invalid_json"; error: unknown };

/**
 * Reads and parses a JSON request body while enforcing a hard byte cap even
 * for chunked requests that omit `Content-Length`.
 */
export async function readBoundedJsonBody(
  request: Request,
  maxBytes: number,
): Promise<BoundedJsonResult> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, reason: "too_large" };
  }

  let rawText: string;
  if (!request.body) {
    rawText = "";
  } else {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let totalBytes = 0;
    let text = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, reason: "too_large" };
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
    } catch (error) {
      return { ok: false, reason: "invalid_json", error };
    }
    rawText = text;
  }

  try {
    return { ok: true, value: JSON.parse(rawText) };
  } catch (error) {
    return { ok: false, reason: "invalid_json", error };
  }
}
