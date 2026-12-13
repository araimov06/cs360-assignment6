import { elapsedHours } from "./date.js";
import { OVERDUE_AGE_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  // NaN >= any number is false, so an invalid date is never overdue.
  return elapsedHours(createdAt, nowText) >= OVERDUE_AGE_HOURS;
}
