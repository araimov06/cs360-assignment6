import { formatAge, hoursSince } from "./format.js";
import {
  HIGH_PRIORITY_AGE_HOURS,
  MEDIUM_PRIORITY_AGE_HOURS,
  PRIORITY_RANK,
  STATUS_LABELS,
  STATUS_RANK,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function statusLabel(status) {
  return Object.hasOwn(STATUS_LABELS, status)
    ? STATUS_LABELS[status]
    : STATUS_LABELS.open;
}

function countRequests(requests, nowText) {
  const counts = Object.fromEntries(
    Object.keys(STATUS_RANK).map((status) => [status, 0]),
  );
  let overdue = 0;

  for (const item of requests) {
    if (Object.hasOwn(counts, item.status)) {
      counts[item.status] += 1;
    }
    if (isOverdueFor(item.createdAt, nowText, item.status)) {
      overdue += 1;
    }
  }

  return { total: requests.length, counts, overdue };
}

function prioritize(item, nowText) {
  const age = hoursSince(item.createdAt, nowText);
  if (Number.isNaN(age)) {
    throw new Error(`Invalid date in request ${item.id}`);
  }

  let x;
  if (item.impact === "high") {
    x = "HIGH";
  } else if (age >= HIGH_PRIORITY_AGE_HOURS) {
    x = "HIGH";
  } else if (item.impact === "medium" || age >= MEDIUM_PRIORITY_AGE_HOURS) {
    x = "MEDIUM";
  } else {
    x = "LOW";
  }

  return {
    id: item.id,
    priority: x,
    priorityRank: PRIORITY_RANK[x],
    age,
    status: item.status,
    title: item.title,
  };
}

function compareEntries(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function formatSummary({ total, counts, overdue }) {
  const statusLines = Object.keys(STATUS_RANK).map(
    (status) => `${STATUS_LABELS[status]}: ${counts[status]}`,
  );

  return [
    "MAINTENANCE REPORT",
    `Total: ${total}`,
    ...statusLines,
    `Overdue: ${overdue}`,
    "--",
  ];
}

function formatEntry(item) {
  return [
    item.id,
    item.priority,
    statusLabel(item.status),
    formatAge(item.age),
    item.title,
  ].join(" | ");
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const entries = requests.map((item) => prioritize(item, nowText));
  entries.sort(compareEntries);
  const summary = formatSummary(countRequests(requests, nowText));

  return [...summary, ...entries.map(formatEntry)].join("\n").trimEnd();
}
