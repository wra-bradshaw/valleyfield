export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogFields = Record<string, unknown>;

export interface SerializedError {
  name: string;
  message: string;
  stack?: string;
  code?: unknown;
  status?: unknown;
  statusCode?: unknown;
  cause?: SerializedError | unknown;
  [key: string]: unknown;
}

export interface Logger {
  debug(event: string, message: string, fields?: LogFields): void;
  info(event: string, message: string, fields?: LogFields): void;
  warn(event: string, message: string, fields?: LogFields): void;
  error(event: string, message: string, fields?: LogFields): void;
  child(bindings: LogFields): Logger;
}

const MAX_ERROR_CAUSE_DEPTH = 4;

/**
 * Extracts enumerable and non-enumerable properties from thrown values so
 * Error instances (including Cloudflare RPC / Email Service errors with
 * custom `code` or `status` fields) are never dropped when logged.
 */
export function serializeError(error: unknown, depth = 0): SerializedError {
  if (error instanceof Error) {
    const serialized: SerializedError = {
      name: error.name,
      message: error.message,
    };

    if (error.stack) {
      serialized.stack = error.stack;
    }

    // Copy any extra enumerable or own properties (e.g. `code`, `status`, `statusCode`, `details`).
    for (const key of Object.getOwnPropertyNames(error)) {
      if (
        key === "name" ||
        key === "message" ||
        key === "stack" ||
        key === "cause"
      ) {
        continue;
      }
      const value = (error as unknown as Record<string, unknown>)[key];
      if (value !== undefined && typeof value !== "function") {
        serialized[key] = value;
      }
    }

    if (error.cause !== undefined) {
      serialized.cause =
        depth < MAX_ERROR_CAUSE_DEPTH
          ? serializeError(error.cause, depth + 1)
          : String(error.cause);
    }

    return serialized;
  }

  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    return {
      name: typeof record.name === "string" ? record.name : "NonErrorObject",
      message:
        typeof record.message === "string"
          ? record.message
          : safeStringify(error),
      ...record,
    };
  }

  return {
    name: typeof error,
    message: String(error),
  };
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function normalizeFields(fields?: LogFields): LogFields {
  if (!fields) return {};

  const normalized: LogFields = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    normalized[key] = value instanceof Error ? serializeError(value) : value;
  }
  return normalized;
}

/**
 * Creates a structured logger tailored for Cloudflare Workers Logs.
 *
 * Emits a single plain object per console call so Workers Logs natively
 * indexes every field in the Query Builder without stringifying.
 */
export function createLogger(bindings: LogFields = {}): Logger {
  const baseFields = normalizeFields(bindings);

  function emit(
    level: LogLevel,
    event: string,
    message: string,
    fields?: LogFields,
  ): void {
    const entry: LogFields = {
      level,
      event,
      message,
      ...baseFields,
      ...normalizeFields(fields),
    };

    switch (level) {
      case "debug":
        console.debug(entry);
        break;
      case "info":
        console.info(entry);
        break;
      case "warn":
        console.warn(entry);
        break;
      case "error":
        console.error(entry);
        break;
    }
  }

  return {
    debug: (event, message, fields) => emit("debug", event, message, fields),
    info: (event, message, fields) => emit("info", event, message, fields),
    warn: (event, message, fields) => emit("warn", event, message, fields),
    error: (event, message, fields) => emit("error", event, message, fields),
    child: (extra) =>
      createLogger({ ...baseFields, ...normalizeFields(extra) }),
  };
}

export const logger = createLogger({ service: "valleyfield" });
