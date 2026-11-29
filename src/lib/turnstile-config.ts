const TURNSTILE_BASE_URL = "https://challenges.cloudflare.com/turnstile/v0";

export const TURNSTILE_SCRIPT_URL = `${TURNSTILE_BASE_URL}/api.js?render=explicit`;

export const TURNSTILE_VERIFY_URL = `${TURNSTILE_BASE_URL}/siteverify`;

export const TURNSTILE_SCRIPT_SELECTOR =
  'script[src*="challenges.cloudflare.com/turnstile"]';

export const TURNSTILE_RESPONSE_FIELD = "cf-turnstile-response";

/** Cloudflare's documented maximum Turnstile token length in bytes. */
export const TURNSTILE_MAX_TOKEN_LENGTH = 2048;

export const TURNSTILE_VERIFY_TIMEOUT_MS = 5000;

/** Cloudflare's documented always-pass Turnstile test site key for local dev. */
export const TURNSTILE_DEV_TEST_SITE_KEY = "1x00000000000000000000AA";
