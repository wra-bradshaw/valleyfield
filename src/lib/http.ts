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
