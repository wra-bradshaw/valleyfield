import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CONTACT_LIMITS,
  CONTACT_MESSAGES,
  formatGuestEstimate,
  GUEST_ESTIMATE,
  getFirstContactValidationError,
  parseContactPayload,
  validateContactFields,
} from "../contact.ts";

describe("parseContactPayload", () => {
  it("flags honeypot when website field is non-empty", () => {
    const parsed = parseContactPayload({ website: " https://spam.example " });
    assert.equal(parsed.honeypotTriggered, true);
  });

  it("trims string fields and clamps guest counts to configured bounds", () => {
    const low = parseContactPayload({
      name: "  Clara Vance  ",
      email: " clara@example.com ",
      details: "  Garden wedding  ",
      guests: -50,
      turnstileToken: " tok ",
    });
    assert.equal(low.honeypotTriggered, false);
    assert.equal(low.turnstileToken, "tok");
    assert.equal(low.enquiry.name, "Clara Vance");
    assert.equal(low.enquiry.email, "clara@example.com");
    assert.equal(low.enquiry.details, "Garden wedding");
    assert.equal(low.enquiry.guests, GUEST_ESTIMATE.min);

    const high = parseContactPayload({ guests: 9999 });
    assert.equal(high.enquiry.guests, GUEST_ESTIMATE.max);

    const missing = parseContactPayload({ guests: Number.NaN });
    assert.equal(missing.enquiry.guests, null);
  });
});

describe("validateContactFields & getFirstContactValidationError", () => {
  it("accepts valid fields", () => {
    const enquiry = {
      name: "Clara Vance",
      email: "clara@example.com",
      details: "Autumn wedding in May.",
      guests: 90,
    };
    assert.deepEqual(validateContactFields(enquiry), {});
    assert.equal(getFirstContactValidationError(enquiry), null);
  });

  it("rejects empty or over-limit fields with consistent messages", () => {
    const badEmail = {
      name: "Clara",
      email: "not-an-email",
      details: "Details",
      guests: 50,
    };
    assert.deepEqual(getFirstContactValidationError(badEmail), {
      field: "email",
      message: CONTACT_MESSAGES.invalidEmail,
      length: "not-an-email".length,
    });

    const longName = {
      name: "a".repeat(CONTACT_LIMITS.nameMax + 1),
      email: "clara@example.com",
      details: "Details",
      guests: 50,
    };
    assert.equal(
      getFirstContactValidationError(longName)?.message,
      CONTACT_MESSAGES.invalidName,
    );
  });
});

describe("formatGuestEstimate", () => {
  it("formats numeric and null guest counts", () => {
    assert.equal(formatGuestEstimate(80), "Around 80 guests");
    assert.equal(formatGuestEstimate(null), "Not specified");
  });
});
