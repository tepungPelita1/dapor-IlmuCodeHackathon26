import assert from "node:assert/strict";
import { test } from "node:test";
import { authErrorMessage, OFFLINE } from "./auth-errors.ts";
import { cleanInviteCode, safeNext, withNext } from "./invite.ts";

test("safeNext keeps same-origin paths and nothing else", () => {
  assert.equal(safeNext("/onboarding?kod=DAPOR1"), "/onboarding?kod=DAPOR1");
  assert.equal(safeNext("/senarai"), "/senarai");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "/\t/evil.com",
    "/\n\\evil.com",
    "/.//evil.com",
    "/a/..//evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "onboarding",
    "/login?next=/login",
    "",
    undefined,
    ["/a", "/b"],
  ]) {
    assert.equal(safeNext(bad), "/", JSON.stringify(bad));
  }
});

test("withNext round-trips through the query string", () => {
  assert.equal(withNext("/login", "/"), "/login");
  const url = new URL(withNext("/signup", "/onboarding?kod=DAPOR1"), "http://x");
  assert.equal(url.searchParams.get("next"), "/onboarding?kod=DAPOR1");
});

test("invite codes survive typing, spaces and pasted links", () => {
  assert.equal(cleanInviteCode(" dapor1 "), "DAPOR1");
  assert.equal(cleanInviteCode("a7x 2k9"), "A7X2K9");
  assert.equal(cleanInviteCode("https://dapor.my/onboarding?kod=a7x2k9"), "A7X2K9");
});

test("an outage never reads as a wrong password", () => {
  assert.equal(authErrorMessage({ status: 0 }), OFFLINE);
  assert.equal(authErrorMessage({ status: 503 }), OFFLINE);
  assert.equal(authErrorMessage({ code: "unexpected_failure", status: 500 }), OFFLINE);
  assert.match(authErrorMessage({ code: "invalid_credentials", status: 400 }), /salah/);
  assert.match(authErrorMessage({ code: "over_request_rate_limit", status: 429 }), /cubaan/);
});
