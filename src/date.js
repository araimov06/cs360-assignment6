const MS_PER_HOUR = 3_600_000;

// Returns the unrounded hours between two date strings, or NaN if either is invalid.
export function elapsedHours(createdAt, nowText) {
  return (new Date(nowText) - new Date(createdAt)) / MS_PER_HOUR;
}
