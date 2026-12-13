import { elapsedHours } from "./date.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  // NaN >= 24 is false, so an invalid date is never overdue.
  return elapsedHours(createdAt, nowText) >= 24;
}
