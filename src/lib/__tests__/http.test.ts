import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidHttpUrl, readBoundedJsonBody } from "../server/http.ts";

describe("isValidHttpUrl", () => {
  it("accepts http and https URLs", () => {
    assert.equal(isValidHttpUrl("https://valleyfieldnewnorfolk.com.au"), true);
    assert.equal(isValidHttpUrl("http://localhost:4321"), true);
  });

  it("rejects non-http protocols and invalid URLs", () => {
    assert.equal(isValidHttpUrl("javascript:alert(1)"), false);
    assert.equal(isValidHttpUrl("not a url"), false);
  });
});

describe("readBoundedJsonBody", () => {
  it("parses valid JSON within the byte cap", async () => {
    const req = new Request("https://example.com/api", {
      method: "POST",
      body: JSON.stringify({ hello: "world" }),
    });
    const result = await readBoundedJsonBody(req, 1024);
    assert.deepEqual(result, { ok: true, value: { hello: "world" } });
  });

  it("aborts chunked streams exceeding the byte cap without Content-Length", async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('{"a":"'));
        controller.enqueue(encoder.encode("x".repeat(64)));
        controller.enqueue(encoder.encode('"}'));
        controller.close();
      },
    });
    const req = new Request("https://example.com/api", {
      method: "POST",
      body: stream,
      duplex: "half",
    } as RequestInit);

    const result = await readBoundedJsonBody(req, 32);
    assert.deepEqual(result, { ok: false, reason: "too_large" });
  });

  it("returns invalid_json on malformed payloads", async () => {
    const req = new Request("https://example.com/api", {
      method: "POST",
      body: "{bad json",
    });
    const result = await readBoundedJsonBody(req, 1024);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.reason, "invalid_json");
    }
  });
});
