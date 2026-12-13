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

  for (const request of requests) {
    if (Object.hasOwn(counts, request.status)) {
      counts[request.status] += 1;
    }
    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      overdue += 1;
    }
  }

  return { total: requests.length, counts, overdue };
}

function isHighPriority(request, ageHours) {
  return request.impact === "high" || ageHours >= HIGH_PRIORITY_AGE_HOURS;
}

function isMediumPriority(request, ageHours) {
  return request.impact === "medium" || ageHours >= MEDIUM_PRIORITY_AGE_HOURS;
}

function priorityOf(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return "HIGH";
  }
  if (isMediumPriority(request, ageHours)) {
    return "MEDIUM";
  }
  return "LOW";
}

function toReportEntry(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = priorityOf(request, ageHours);
  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    ageHours,
    status: request.status,
    title: request.title,
  };
}

function compareEntries(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.ageHours !== right.ageHours) {
    return right.ageHours - left.ageHours;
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

function formatEntry(entry) {
  return [
    entry.id,
    entry.priority,
    statusLabel(entry.status),
    formatAge(entry.ageHours),
    entry.title,
  ].join(" | ");
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const entries = requests.map((request) => toReportEntry(request, nowText));
  entries.sort(compareEntries);
  const summary = formatSummary(countRequests(requests, nowText));

  return [...summary, ...entries.map(formatEntry)].join("\n").trimEnd();
}
