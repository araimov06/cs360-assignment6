import { elapsedHours } from "./date.js";

export function hoursSince(createdAt, nowText) {
  const hours = elapsedHours(createdAt, nowText);
  return Math.max(0, Math.floor(hours));
}

export function formatAge(hours) {
  return `${hours}h`;
}
