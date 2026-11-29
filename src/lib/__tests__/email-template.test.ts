import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  EMAIL_PLACEHOLDERS,
  escapeHtml,
  formatContactConfirmationHtml,
  formatContactConfirmationText,
} from "../email-template.ts";

describe("escapeHtml", () => {
  it("escapes HTML special characters", () => {
    assert.equal(
      escapeHtml(`<script>"a" & 'b'</script>`),
      "&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;",
    );
  });
});

describe("formatContactConfirmationHtml", () => {
  it("substitutes placeholders in a single pass with HTML escaping", () => {
    const template = `<p>Hi ${EMAIL_PLACEHOLDERS.name}</p><p>${EMAIL_PLACEHOLDERS.guestsLine}</p><p>${EMAIL_PLACEHOLDERS.details}</p><a href="${EMAIL_PLACEHOLDERS.siteUrl}">${EMAIL_PLACEHOLDERS.displayHost}</a><p>${EMAIL_PLACEHOLDERS.year}</p>`;

    const rendered = formatContactConfirmationHtml(template, {
      name: `<b>Clara</b> ${EMAIL_PLACEHOLDERS.details}`,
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
    assert.ok(rendered.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
    assert.ok(rendered.includes('href="https://valleyfieldnewnorfolk.com.au"'));
    assert.ok(rendered.includes(">valleyfieldnewnorfolk.com.au</a>"));
    assert.ok(rendered.includes("<p>2026</p>"));
  });

  it("replaces every placeholder in the exported React Email HTML template", () => {
    const exportedHtml = readFileSync(
      resolve(
        import.meta.dirname,
        "../../emails/.generated/contact-confirmation.html",
      ),
      "utf8",
    );

    const rendered = formatContactConfirmationHtml(exportedHtml, {
      name: "Clara Vance",
      guestsLine: "Around 90 guests",
      details: "Garden wedding in May.",
      siteUrl: "https://valleyfieldnewnorfolk.com.au",
      year: 2026,
    });

    for (const sentinel of Object.values(EMAIL_PLACEHOLDERS)) {
      assert.equal(
        rendered.includes(sentinel),
        false,
        `Rendered email still contains unreplaced placeholder: ${sentinel}`,
      );
    }
    assert.ok(rendered.includes("Clara Vance"));
    assert.ok(rendered.includes("Around 90 guests"));
    assert.ok(rendered.includes("Garden wedding in May."));
    assert.ok(
      rendered.includes(
        "https://valleyfieldnewnorfolk.com.au/email/valleyfield-wordmark.png",
      ),
    );
    assert.ok(rendered.includes("2026"));
  });
});

describe("formatContactConfirmationText", () => {
  it("formats plain-text confirmation with enquiry summary", () => {
    const text = formatContactConfirmationText({
      name: "Clara Vance",
      guestsLine: "Around 90 guests",
      details: "Garden wedding in May.",
    });
    assert.ok(text.includes("Hi Clara Vance,"));
    assert.ok(text.includes("Rough guest estimate: Around 90 guests"));
    assert.ok(text.includes("Garden wedding in May."));
  });
});
