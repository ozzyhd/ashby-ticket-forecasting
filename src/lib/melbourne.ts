const TZ = "Australia/Melbourne";

export interface MelbourneClock {
  isoDate: string;
  weekday: string;
  weekdayShort: string;
  hour: number;
  minute: number;
  label: string;
  tzAbbr: string;
}

function parts(date = new Date()) {
  const bag = new Intl.DateTimeFormat("en-AU", {
    timeZone: TZ,
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).formatToParts(date);
  const get = (type: string) => bag.find((part) => part.type === type)?.value ?? "";
  return {
    weekday: get("weekday"),
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    tzAbbr: get("timeZoneName") || "AEDT",
  };
}

export function melbourneNow(date = new Date()): MelbourneClock {
  const p = parts(date);
  const isoDate = `${p.year}-${p.month}-${p.day}`;
  const weekdayShort = p.weekday.slice(0, 3).toUpperCase();
  const hh = String(p.hour).padStart(2, "0");
  const mm = String(p.minute).padStart(2, "0");
  return {
    isoDate,
    weekday: p.weekday,
    weekdayShort,
    hour: p.hour,
    minute: p.minute,
    tzAbbr: p.tzAbbr,
    label: `${weekdayShort} ${p.day} ${monthName(p.month)} ${p.year}  ${hh}:${mm} ${p.tzAbbr}`,
  };
}

function monthName(month: string): string {
  const names = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  return names[Number(month) - 1] ?? month;
}

export function daysUntil(eventDate: string, todayIso: string): number {
  const event = Date.parse(`${eventDate}T00:00:00Z`);
  const today = Date.parse(`${todayIso}T00:00:00Z`);
  return Math.round((event - today) / 86_400_000);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function weekdayName(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-AU", {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);
}
