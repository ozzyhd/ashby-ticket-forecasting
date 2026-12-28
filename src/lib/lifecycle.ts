import lifecycleJson from "../data/lifecycle.json";
import type {
  CategoryKey,
  LifecycleData,
  LifecycleKind,
  LifecyclePhase,
  LifecycleSeries,
} from "../types";

export const lifecycle = lifecycleJson as LifecycleData;

export function lifecycleKindForCategory(category: string): LifecycleKind {
  if (
    category === "Standalone Shows" ||
    category === "Standalone Shows excl. Sandbox festival" ||
    category === "Standalone ex-Sandbox"
  ) {
    return "standalone";
  }
  return "clubNights";
}

export function seriesFor(kind: LifecycleKind): LifecycleSeries {
  return kind === "standalone" ? lifecycle.standalone : lifecycle.clubNights;
}

export function phaseForDays(kind: LifecycleKind, daysOut: number): LifecyclePhase {
  const days = Math.max(0, daysOut);
  const series = seriesFor(kind);
  return (
    series.phases.find((phase) => {
      const max = phase.maxDays ?? Number.POSITIVE_INFINITY;
      return days >= phase.minDays && days <= max;
    }) ?? series.phases[series.phases.length - 1]
  );
}

export function remainingPhases(kind: LifecycleKind, daysOut: number): LifecyclePhase[] {
  const current = phaseForDays(kind, daysOut);
  const series = seriesFor(kind);
  const index = series.phases.findIndex((phase) => phase.id === current.id);
  return series.phases.slice(Math.max(0, index));
}

export function kindFromForecastCategory(category: CategoryKey): LifecycleKind {
  return lifecycleKindForCategory(category);
}
