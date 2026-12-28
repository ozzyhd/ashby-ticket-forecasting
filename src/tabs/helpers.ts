import { formatDateAu } from "../lib/format";
import { daysUntil as daysUntilRaw } from "../lib/melbourne";

export function daysUntil(eventDate: string, todayIso: string) {
  return daysUntilRaw(eventDate, todayIso);
}

export function formatDateSafe(iso: string) {
  return formatDateAu(iso);
}
