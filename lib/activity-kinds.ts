export const activityKinds = ["view", "save", "cook"] as const;
export type ActivityKind = (typeof activityKinds)[number];

/**
 * Tells the server that this visitor opened, saved or cooked a recipe, once per browser tab and recipe.
 * Fire and forget: nothing on the page waits for it. Browser only.
 */
export function reportActivity(id: string, kind: ActivityKind) {
  try {
    const key = `fm:seen:${kind}:${id}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Storage is blocked: the server still counts a visitor only once a day.
  }
  fetch("/api/activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, kind }),
    keepalive: true,
  }).catch(() => {});
}
