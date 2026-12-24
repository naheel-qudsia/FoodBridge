export interface DeadlineInfo {
  label: string;
  timeOnly: string;
  isUrgent: boolean;
  isExpired: boolean;
}

export function getDeadlineInfo(isoString: string): DeadlineInfo {
  const target = Date.parse(isoString);
  if (Number.isNaN(target)) {
    return { label: isoString, timeOnly: isoString, isUrgent: false, isExpired: false };
  }

  const now = Date.now();
  const diffMs = target - now;
  const threeHoursMs = 3 * 60 * 60 * 1000;
  const dateObj = new Date(target);
  const timeOnly = dateObj.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const isSameDay = dateObj.toDateString() === new Date(now).toDateString();
  const dayLabel = isSameDay
    ? "today"
    : dateObj.toLocaleDateString([], { month: "short", day: "numeric" });

  if (diffMs <= 0) {
    return { label: `Deadline passed (${timeOnly})`, timeOnly, isUrgent: false, isExpired: true };
  }

  return {
    label: `Collect before ${timeOnly} ${dayLabel}`,
    timeOnly,
    isUrgent: diffMs <= threeHoursMs,
    isExpired: false,
  };
}

export function formatDateTime(isoString: string): string {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return isoString;
  return new Date(parsed).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatEnumLabel(value: string): string {
  const clean = value.replaceAll("_", " ").trim();
  if (!clean) return "";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
