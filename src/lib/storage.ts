import type { UpcomingShow } from "../types";
import seed from "../data/upcoming.json";

const KEY = "ashby-upcoming-shows-v1";

export function loadShows(): UpcomingShow[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed) as UpcomingShow[];
    const parsed = JSON.parse(raw) as UpcomingShow[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return structuredClone(seed) as UpcomingShow[];
    }
    return parsed;
  } catch {
    return structuredClone(seed) as UpcomingShow[];
  }
}

export function saveShows(shows: UpcomingShow[]) {
  localStorage.setItem(KEY, JSON.stringify(shows));
}

export function resetShows(): UpcomingShow[] {
  localStorage.removeItem(KEY);
  return structuredClone(seed) as UpcomingShow[];
}

export function seedShows(): UpcomingShow[] {
  return structuredClone(seed) as UpcomingShow[];
}
