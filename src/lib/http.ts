export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  METHOD_NOT_ALLOWED: 405,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
} as const;

export function jsonResponse(
  body: Record<string, unknown>,
  status: number = HTTP_STATUS.OK,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

export function methodNotAllowedResponse(): Response {
  return jsonResponse(
    { error: "Method not allowed." },
    HTTP_STATUS.METHOD_NOT_ALLOWED,
  );
}
