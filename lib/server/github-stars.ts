import { cacheLife, cacheTag } from "next/cache"
import {
  DIFFLY_GITHUB_REPO,
  parseGitHubRepoStars,
  type GitHubRepoStars,
} from "@/lib/github/repo-stars"

const GITHUB_API_TIMEOUT_MS = 2_500

function isTimeoutError(error: unknown): boolean {
  if (error instanceof DOMException) {
    return error.name === "TimeoutError" || error.name === "AbortError"
  }

  if (error instanceof Error) {
    return error.name === "TimeoutError" || error.name === "AbortError"
  }

  return false
}

export async function getDifflyRepoStars(): Promise<GitHubRepoStars> {
  "use cache"

  cacheTag("github-repo-stars")

  const token = process.env.GITHUB_TOKEN?.trim()
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "diffly-app",
    "X-GitHub-Api-Version": "2022-11-28",
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${DIFFLY_GITHUB_REPO.owner}/${DIFFLY_GITHUB_REPO.name}`,
      {
        headers,
        signal: AbortSignal.timeout(GITHUB_API_TIMEOUT_MS),
      }
    )

    if (response.status === 403 || response.status === 429) {
      cacheLife({ stale: 300, revalidate: 300, expire: 3600 })

      return { status: "unavailable", reason: "rate-limited" }
    }

    if (!response.ok) {
      cacheLife("minutes")

      return { status: "unavailable", reason: "upstream-error" }
    }

    const payload: unknown = await response.json()
    const parsed = parseGitHubRepoStars(payload)

    if (parsed.status === "available") {
      cacheLife("hours")

      return parsed
    }

    cacheLife("minutes")

    return parsed
  } catch (error) {
    cacheLife("minutes")

    return {
      status: "unavailable",
      reason: isTimeoutError(error) ? "timeout" : "network-error",
    }
  }
}
