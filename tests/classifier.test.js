import { test } from "node:test";
import assert from "node:assert/strict";
import {
  classifyTicket,
  CASE_TYPE,
  SEVERITY,
  DEPARTMENT,
} from "../lib/classifier.js";

const run = (message) => classifyTicket({ ticket_id: "T-TEST", message });

test("sample 1 — wrong transfer", () => {
  const r = run("I sent 3000 to wrong number");
  assert.equal(r.case_type, CASE_TYPE.WRONG_TRANSFER);
  assert.equal(r.severity, SEVERITY.HIGH);
  assert.equal(r.department, DEPARTMENT.DISPUTE_RESOLUTION);
});

test("sample 2 — payment failed", () => {
  const r = run("Payment failed but balance deducted");
  assert.equal(r.case_type, CASE_TYPE.PAYMENT_FAILED);
  assert.equal(r.severity, SEVERITY.HIGH);
  assert.equal(r.department, DEPARTMENT.PAYMENTS_OPS);
});

test("sample 3 — phishing", () => {
  const r = run("Someone called asking my OTP, is that bKash?");
  assert.equal(r.case_type, CASE_TYPE.PHISHING);
  assert.equal(r.severity, SEVERITY.CRITICAL);
  assert.equal(r.department, DEPARTMENT.FRAUD_RISK);
  assert.equal(r.human_review_required, true);
});

test("sample 4 — refund", () => {
  const r = run("Please refund my last transaction, I changed my mind");
  assert.equal(r.case_type, CASE_TYPE.REFUND_REQUEST);
  assert.equal(r.severity, SEVERITY.LOW);
  assert.equal(r.department, DEPARTMENT.CUSTOMER_SUPPORT);
});

test("sample 5 — other", () => {
  const r = run("App crashed when I opened it");
  assert.equal(r.case_type, CASE_TYPE.OTHER);
  assert.equal(r.severity, SEVERITY.LOW);
});

test("ticket_id is echoed", () => {
  const r = classifyTicket({ ticket_id: "T-999", message: "App crashed" });
  assert.equal(r.ticket_id, "T-999");
});

test("confidence stays in range", () => {
  for (const m of ["I sent 3000 to wrong number", "App crashed", "refund please"]) {
    const r = run(m);
    assert.ok(r.confidence >= 0 && r.confidence <= 1);
  }
});

test("summary never requests secrets", () => {
  const r = run("scammer asked me to share my OTP and PIN and password");
  const s = r.agent_summary.toLowerCase();
  assert.ok(!s.includes("share your otp"));
  assert.ok(!s.includes("enter your pin"));
});
