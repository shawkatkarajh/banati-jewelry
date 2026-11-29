/** Shared easing for all motion on the site: a slow, soft "ease-out-quint" (no bounce). */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Custom event to start the top progress bar from code (e.g. router.push in the language toggle). */
export const ROUTE_PROGRESS_EVENT = "banati:route-progress-start";

export function startRouteProgress() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(ROUTE_PROGRESS_EVENT));
}
