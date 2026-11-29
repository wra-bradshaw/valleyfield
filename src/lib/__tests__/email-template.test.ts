import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  EMAIL_PLACEHOLDERS,
  escapeHtml,
  formatContactConfirmationText,
  formatContactEmailHtml,
  formatContactOwnerText,
} from "../email-template.ts";

describe("escapeHtml", () => {
  it("escapes HTML special characters", () => {
    assert.equal(
      escapeHtml(`<script>"a" & 'b'</script>`),
      "&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;",
    );
  });
});

describe("formatContactEmailHtml", () => {
  it("substitutes placeholders in a single pass with HTML escaping", () => {
    const template = `<p>Hi ${EMAIL_PLACEHOLDERS.name} (${EMAIL_PLACEHOLDERS.email})</p><p>${EMAIL_PLACEHOLDERS.guestsLine}</p><p>${EMAIL_PLACEHOLDERS.details}</p><a href="${EMAIL_PLACEHOLDERS.siteUrl}">${EMAIL_PLACEHOLDERS.displayHost}</a><p>${EMAIL_PLACEHOLDERS.year}</p>`;

    const rendered = formatContactEmailHtml(template, {
      name: `<b>Clara</b> ${EMAIL_PLACEHOLDERS.details}`,
      email: "clara@example.com",
      guestsLine: "Around 90 guests",
      details: "Line 1\n<script>alert(1)</script>",
      siteUrl: "https://valleyfieldnewnorfolk.com.au/",
      year: 2026,
    });

    assert.ok(
      rendered.includes(
        `&lt;b&gt;Clara&lt;/b&gt; ${EMAIL_PLACEHOLDERS.details}`,
      ),
      "user input containing placeholder tokens must not be double-substituted",
    );
    assert.ok(rendered.includes("clara@example.com"));
    assert.ok(rendered.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
    assert.ok(rendered.includes('href="https://valleyfieldnewnorfolk.com.au"'));
    assert.ok(rendered.includes(">valleyfieldnewnorfolk.com.au</a>"));
    assert.ok(rendered.includes("<p>2026</p>"));
  });

  for (const templateFile of [
    "contact-confirmation.html",
    "contact-owner.html",
  ]) {
    it(`replaces every placeholder in exported ${templateFile}`, () => {
      const exportedHtml = readFileSync(
        resolve(import.meta.dirname, "../../emails/.generated", templateFile),
        "utf8",
      );

      const rendered = formatContactEmailHtml(exportedHtml, {
        name: "Clara Vance",
        email: "clara@example.com",
        guestsLine: "Around 90 guests",
        details: "Garden wedding in May.",
        siteUrl: "https://valleyfieldnewnorfolk.com.au",
        year: 2026,
      });

      for (const sentinel of Object.values(EMAIL_PLACEHOLDERS)) {
        assert.equal(
          rendered.includes(sentinel),
          false,
          `${templateFile} still contains unreplaced placeholder: ${sentinel}`,
        );
      }
      assert.ok(rendered.includes("Clara Vance"));
      assert.ok(rendered.includes("Around 90 guests"));
      assert.ok(rendered.includes("Garden wedding in May."));
      assert.ok(rendered.includes("2026"));
    });
  }
});

describe("plain-text email formatters", () => {
  it("formats guest confirmation plain text", () => {
    const text = formatContactConfirmationText({
      name: "Clara Vance",
      guestsLine: "Around 90 guests",
      details: "Garden wedding in May.",
    });
    assert.ok(text.includes("Hi Clara Vance,"));
    assert.ok(text.includes("Rough guest estimate: Around 90 guests"));
    assert.ok(text.includes("Garden wedding in May."));
  });

  it("formats owner notification plain text with guest email", () => {
    const text = formatContactOwnerText({
      name: "Clara Vance",
      email: "clara@example.com",
      guestsLine: "Around 90 guests",
      details: "Garden wedding in May.",
    });
    assert.ok(text.includes("From: Clara Vance <clara@example.com>"));
    assert.ok(text.includes("Rough guest estimate: Around 90 guests"));
    assert.ok(text.includes("Garden wedding in May."));
  });
});
