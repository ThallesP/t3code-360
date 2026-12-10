export function relativeTime(minutesAgo: number) {
  if (minutesAgo < 1) return "now";
  if (minutesAgo < 60) return `${minutesAgo}m`;
  if (minutesAgo < 60 * 24) return `${Math.floor(minutesAgo / 60)}h`;
  return `${Math.floor(minutesAgo / (60 * 24))}d`;
}
