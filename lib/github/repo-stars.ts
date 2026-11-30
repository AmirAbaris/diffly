export const DIFFLY_GITHUB_REPO = {
  owner: "AmirAbaris",
  name: "diffly",
  url: "https://github.com/AmirAbaris/diffly/",
} as const

export type GitHubStarsUnavailableReason =
  | "rate-limited"
  | "timeout"
  | "network-error"
  | "upstream-error"
  | "invalid-payload"

export type GitHubRepoStars =
  | {
      readonly status: "available"
      readonly stargazersCount: number
    }
  | {
      readonly status: "unavailable"
      readonly reason: GitHubStarsUnavailableReason
    }

export const UNAVAILABLE_GITHUB_STARS: GitHubRepoStars = {
  status: "unavailable",
  reason: "upstream-error",
}

export interface FormattedGitHubStars {
  readonly compact: string
  readonly exact: string
}

const EXACT_STAR_FORMATTER = new Intl.NumberFormat("en-US")

function formatScaledUnit(value: number, suffix: "k" | "m"): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}${suffix}`
}

export function parseGitHubRepoStars(payload: unknown): GitHubRepoStars {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    return { status: "unavailable", reason: "invalid-payload" }
  }

  const rawCount = (payload as Record<string, unknown>).stargazers_count

  if (
    typeof rawCount !== "number" ||
    !Number.isFinite(rawCount) ||
    rawCount < 0
  ) {
    return { status: "unavailable", reason: "invalid-payload" }
  }

  return {
    status: "available",
    stargazersCount: Math.floor(rawCount),
  }
}

export function formatCompactStarCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return "0"
  }

  const whole = Math.floor(count)

  if (whole < 1_000) {
    return String(whole)
  }

  const thousands = Math.round(whole / 100) / 10

  if (thousands < 1_000) {
    return formatScaledUnit(thousands, "k")
  }

  const millions = Math.round(whole / 100_000) / 10

  return formatScaledUnit(millions, "m")
}

export function formatGitHubRepoStars(
  stars: GitHubRepoStars
): FormattedGitHubStars | null {
  if (stars.status === "unavailable") {
    return null
  }

  return {
    compact: formatCompactStarCount(stars.stargazersCount),
    exact: EXACT_STAR_FORMATTER.format(stars.stargazersCount),
  }
}
