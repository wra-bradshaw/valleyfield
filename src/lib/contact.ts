export const CONTACT_API_PATH = "/api/contact";

/** Maximum accepted JSON request body size for `/api/contact` (32 KiB). */
export const CONTACT_MAX_BODY_BYTES = 32_768;

export const CONTACT_LIMITS = {
  nameMax: 200,
  emailMax: 320,
  detailsMax: 10_000,
} as const;

export const GUEST_ESTIMATE = {
  min: 10,
  max: 150,
  step: 5,
  defaultValue: 80,
} as const;

export const CONTACT_MESSAGES = {
  invalidPayload: "Invalid request payload.",
  payloadTooLarge: "Your enquiry is too large to process.",
  invalidName: "Please enter your full name.",
  invalidEmail: "Please enter a valid email address.",
  invalidDetails:
    "Please include some details about your event and approximate dates.",
  missingTurnstile: "Please complete the verification check and try again.",
  turnstileFailed: "Verification check failed. Please try again.",
  turnstileUnconfigured:
    "Verification service is not configured. Please try again later.",
  sendFailed:
    "Something went wrong while sending your enquiry. Please try again later.",
  sendRetry:
    "Something went wrong while sending your enquiry. Please try again.",
  networkError:
    "Unable to reach the server right now. Please try again in a moment.",
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactApiResponse = { ok: true } | { ok: false; error: string };

export interface ContactFormValues {
  name: string;
  email: string;
  details: string;
  guests: number;
  website: string;
}

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  details?: string;
}

export interface SanitizedContactEnquiry {
  name: string;
  email: string;
  details: string;
  guests: number | null;
}

export interface ParsedContactPayload {
  honeypotTriggered: boolean;
  turnstileToken: string;
  enquiry: SanitizedContactEnquiry;
}

export function formatGuestEstimate(guests: number | null): string {
  return guests !== null ? `Around ${guests} guests` : "Not specified";
}

export function validateContactFields(values: {
  name: string;
  email: string;
  details: string;
}): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const details = values.details.trim();

  if (!name || name.length > CONTACT_LIMITS.nameMax) {
    errors.name = CONTACT_MESSAGES.invalidName;
  }
  if (
    !email ||
    email.length > CONTACT_LIMITS.emailMax ||
    !EMAIL_PATTERN.test(email)
  ) {
    errors.email = CONTACT_MESSAGES.invalidEmail;
  }
  if (!details || details.length > CONTACT_LIMITS.detailsMax) {
    errors.details = CONTACT_MESSAGES.invalidDetails;
  }

  return errors;
}

export interface ContactValidationFailure {
  field: keyof ContactFieldErrors;
  message: string;
  length: number;
}

export function getFirstContactValidationError(
  enquiry: SanitizedContactEnquiry,
): ContactValidationFailure | null {
  const errors = validateContactFields(enquiry);
  const fields: readonly (keyof ContactFieldErrors)[] = [
    "name",
    "email",
    "details",
  ];
  for (const field of fields) {
    const message = errors[field];
    if (message) {
      return { field, message, length: enquiry[field].length };
    }
  }
  return null;
}

function readTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseGuestCount(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  const rounded = Math.round(value);
  return Math.min(GUEST_ESTIMATE.max, Math.max(GUEST_ESTIMATE.min, rounded));
}

export function parseContactPayload(raw: unknown): ParsedContactPayload {
  const record =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const website = readTrimmedString(record.website);

  return {
    honeypotTriggered: website.length > 0,
    turnstileToken: readTrimmedString(record.turnstileToken),
    enquiry: {
      name: readTrimmedString(record.name),
      email: readTrimmedString(record.email),
      details: readTrimmedString(record.details),
      guests: parseGuestCount(record.guests),
    },
  };
}
