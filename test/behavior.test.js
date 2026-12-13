import assert from "node:assert/strict";
import test from "node:test";
import { buildMaintenanceReport } from "../src/report.js";

const now = "2026-11-24T12:00:00Z";

function request(overrides) {
  return {
    id: "T-1",
    title: "Sample",
    createdAt: now,
    status: "open",
    impact: "low",
    ...overrides,
  };
}

function lastLine(overrides) {
  return buildMaintenanceReport([request(overrides)], now).split("\n").at(-1);
}

test("priority changes exactly at 24 and 72 hours", () => {
  assert.match(lastLine({ createdAt: "2026-11-23T12:00:01Z" }), /LOW/);
  assert.match(lastLine({ createdAt: "2026-11-23T12:00:00Z" }), /MEDIUM/);
  assert.match(lastLine({ createdAt: "2026-11-21T12:00:01Z" }), /MEDIUM/);
  assert.match(lastLine({ createdAt: "2026-11-21T12:00:00Z" }), /HIGH/);
});

test("a request becomes overdue at exactly 24 hours", () => {
  const report = buildMaintenanceReport(
    [
      request({ createdAt: "2026-11-23T12:00:00Z" }),
      request({ createdAt: "2026-11-23T12:00:01Z" }),
    ],
    now,
  );
  assert.match(report, /Overdue: 1/);
});

test("equal priority and age are ordered by status", () => {
  const report = buildMaintenanceReport(
    [
      request({ id: "B", status: "review" }),
      request({ id: "A", status: "open" }),
    ],
    now,
  );
  assert.ok(report.indexOf("A |") < report.indexOf("B |"));
});

test("an unknown status is in the total and labelled Open", () => {
  const report = buildMaintenanceReport(
    [request({ status: "waiting" })],
    now,
  );
  assert.match(report, /Total: 1\nOpen: 0/);
  assert.match(report, /LOW \| Open \| 0h/);
});

test("a future creation date has age zero", () => {
  assert.match(lastLine({ createdAt: "2026-11-25T12:00:00Z" }), /0h/);
});

test("an empty list produces only the summary", () => {
  assert.ok(buildMaintenanceReport([], now).endsWith("Overdue: 0\n--"));
});

test("a non-array input is rejected", () => {
  assert.throws(() => buildMaintenanceReport({}, now), TypeError);
});
