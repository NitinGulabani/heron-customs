import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateDeadline } from "@/lib/datetime";

const deadline = (arrival: string, leadDays: number, timezone = "Europe/Amsterdam", cutOffTime = "16:00") =>
  calculateDeadline({
    arrivalDate: new Date(`${arrival}T00:00:00.000Z`),
    leadDays,
    timezone,
    cutOffTime,
  }).toISOString();

test("one working day before a midweek arrival", () => {
  // Thursday 10 December: Wednesday, 16:00 in winter time
  assert.equal(deadline("2026-12-10", 1), "2026-12-09T15:00:00.000Z");
});

test("weekends are skipped", () => {
  const friday = "2026-12-04T15:00:00.000Z";
  assert.equal(deadline("2026-12-07", 1), friday); // Monday
  assert.equal(deadline("2026-12-06", 1), friday); // Sunday
  assert.equal(deadline("2026-12-05", 1), friday); // Saturday
  assert.equal(deadline("2026-12-08", 3), "2026-12-03T15:00:00.000Z"); // Tuesday to Thursday
  assert.equal(deadline("2026-12-10", 5), "2026-12-03T15:00:00.000Z"); // a full week
});

test("no lead days uses the arrival day, or the Friday before a weekend", () => {
  assert.equal(deadline("2026-12-10", 0), "2026-12-10T15:00:00.000Z");
  assert.equal(deadline("2026-12-06", 0), "2026-12-04T15:00:00.000Z");
});

test("the cut-off follows the port's own timezone and daylight saving", () => {
  assert.equal(deadline("2026-07-02", 1), "2026-07-01T14:00:00.000Z"); // summer time
  // Clocks change on Sunday 25 October, between the deadline and the arrival
  assert.equal(deadline("2026-10-26", 1), "2026-10-23T14:00:00.000Z");
  assert.equal(deadline("2026-12-10", 1, "Asia/Kolkata", "17:00"), "2026-12-09T11:30:00.000Z");
  assert.equal(deadline("2026-12-10", 1, "America/New_York", "20:00"), "2026-12-10T01:00:00.000Z");
});
