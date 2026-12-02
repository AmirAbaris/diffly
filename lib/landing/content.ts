export type LandingPillar = {
  readonly id: string
  readonly title: string
  readonly body: string
}

export type LandingPreviewLine = {
  readonly kind: "context" | "added" | "removed" | "marker"
  readonly text: string
  readonly lineNumber?: number
}

export const LANDING_TAGLINE =
  "Practice reading agent-written diffs before they reach production."

export const LANDING_PILLARS: readonly LandingPillar[] = [
  {
    id: "defects",
    title: "Curated defects",
    body: "Each challenge hides a real class of bug—races, auth gaps, injection—in PR-sized diffs.",
  },
  {
    id: "scoring",
    title: "Verdict scoring",
    body: "Mark lines you would block. Scoring surfaces misses and false alarms with no hand-waving.",
  },
  {
    id: "coach",
    title: "Agent Coach",
    body: "Replay a run with your own model keys when you want a second opinion on what you missed.",
  },
] as const

export const LANDING_PREVIEW_LINES: readonly LandingPreviewLine[] = [
  { kind: "context", lineNumber: 41, text: "  await mutex.acquire()" },
  { kind: "removed", lineNumber: 42, text: "-  const user = getCachedUser()" },
  {
    kind: "added",
    lineNumber: 42,
    text: "+  const user = cache.get(id) ?? fetchUser(id)",
  },
  { kind: "context", lineNumber: 43, text: "  await transfer(user, amount)" },
  { kind: "marker", text: "Would you block this hunk?" },
] as const
