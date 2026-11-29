import { formatAppointmentNotice, SITE } from "./site.ts";

export const EMAIL_PLACEHOLDERS = {
  name: "__VALLEYFIELD_NAME__",
  guestsLine: "__VALLEYFIELD_GUESTS__",
  details: "__VALLEYFIELD_DETAILS__",
  siteUrl: "https://valleyfield-site-url.invalid",
  displayHost: "valleyfield-site-url.invalid",
  year: "__VALLEYFIELD_YEAR__",
} as const;

export const CONFIRMATION_COPY = {
  lead: `This email is to confirm your enquiry about hosting an event at ${SITE.name}.`,
  followup:
    "Thank you for getting in touch. You can expect a response in the coming weeks.",
  guestEstimateLabel: "Rough guest estimate",
} as const;

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

export interface ContactConfirmationTemplateValues {
  name: string;
  guestsLine: string;
  details: string;
  siteUrl: string;
  year?: number;
}

export function formatContactConfirmationText({
  name,
  guestsLine,
  details,
}: Pick<
  ContactConfirmationTemplateValues,
  "name" | "guestsLine" | "details"
>): string {
  return [
    `Hi ${name},`,
    "",
    CONFIRMATION_COPY.lead,
    CONFIRMATION_COPY.followup,
    "",
    "Summary of your enquiry:",
    `${CONFIRMATION_COPY.guestEstimateLabel}: ${guestsLine}`,
    "",
    details,
    "",
    SITE.name,
    SITE.address,
    formatAppointmentNotice(),
  ].join("\n");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const PLACEHOLDER_KEYS = [
  EMAIL_PLACEHOLDERS.siteUrl,
  EMAIL_PLACEHOLDERS.displayHost,
  EMAIL_PLACEHOLDERS.name,
  EMAIL_PLACEHOLDERS.guestsLine,
  EMAIL_PLACEHOLDERS.details,
  EMAIL_PLACEHOLDERS.year,
] as const;

const PLACEHOLDER_RE = new RegExp(
  PLACEHOLDER_KEYS.map(escapeRegExp).join("|"),
  "g",
);

/**
 * Hydrates a build-time exported React Email HTML template in a single pass
 * with HTML-escaped runtime values, preventing placeholder injection.
 */
export function formatContactConfirmationHtml(
  template: string,
  {
    name,
    guestsLine,
    details,
    siteUrl,
    year = new Date().getFullYear(),
  }: ContactConfirmationTemplateValues,
): string {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const displayHost = new URL(normalizedSiteUrl).host;

  const replacements: Record<string, string> = {
    [EMAIL_PLACEHOLDERS.siteUrl]: escapeHtml(normalizedSiteUrl),
    [EMAIL_PLACEHOLDERS.displayHost]: escapeHtml(displayHost),
    [EMAIL_PLACEHOLDERS.name]: escapeHtml(name),
    [EMAIL_PLACEHOLDERS.guestsLine]: escapeHtml(guestsLine),
    [EMAIL_PLACEHOLDERS.details]: escapeHtml(details),
    [EMAIL_PLACEHOLDERS.year]: String(year),
  };

  return template.replace(PLACEHOLDER_RE, (match) => replacements[match] ?? "");
}
