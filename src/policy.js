// Business rules of the maintenance report. Change policy here, not in the logic.

export const HIGH_PRIORITY_AGE_HOURS = 72;
export const MEDIUM_PRIORITY_AGE_HOURS = 24;
export const OVERDUE_AGE_HOURS = 24;

export const PRIORITY_RANK = Object.freeze({
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
});

// Order of statuses when priority and age are equal; also the summary order.
export const STATUS_RANK = Object.freeze({
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
});

export const STATUS_LABELS = Object.freeze({
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
});
