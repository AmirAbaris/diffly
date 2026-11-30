import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  DIFFLY_GITHUB_REPO,
  UNAVAILABLE_GITHUB_STARS,
  formatCompactStarCount,
  formatGitHubRepoStars,
  parseGitHubRepoStars,
} from "@/lib/github/repo-stars"

const { cacheLifeMock, cacheTagMock } = vi.hoisted(() => ({
  cacheLifeMock: vi.fn(),
  cacheTagMock: vi.fn(),
}))

vi.mock("next/cache", () => ({
  cacheLife: cacheLifeMock,
  cacheTag: cacheTagMock,
}))

import { getDifflyRepoStars } from "@/lib/server/github-stars"

describe("formatCompactStarCount", () => {
  it.each([
    [0, "0"],
    [-5, "0"],
    [Number.NaN, "0"],
    [Number.POSITIVE_INFINITY, "0"],
    [2, "2"],
    [42, "42"],
    [999, "999"],
    [1_000, "1k"],
    [1_200, "1.2k"],
    [1_250, "1.3k"],
    [9_999, "10k"],
    [10_000, "10k"],
    [999_949, "999.9k"],
    [999_950, "1m"],
    [1_000_000, "1m"],
    [1_250_000, "1.3m"],
  ])("formats %s as %s", (input, expected) => {
    expect(formatCompactStarCount(input)).toBe(expected)
  })
})

describe("parseGitHubRepoStars", () => {
  it("parses valid non-negative integer and floors floats", () => {
    expect(parseGitHubRepoStars({ stargazers_count: 42 })).toEqual({
      status: "available",
      stargazersCount: 42,
    })
    expect(parseGitHubRepoStars({ stargazers_count: 19.9 })).toEqual({
      status: "available",
      stargazersCount: 19,
    })
    expect(parseGitHubRepoStars({ stargazers_count: 0 })).toEqual({
      status: "available",
      stargazersCount: 0,
    })
  })

  it.each([
    null,
    undefined,
    "42",
    [],
    {},
    { stargazers_count: -1 },
    { stargazers_count: Number.NaN },
    { stargazers_count: Number.POSITIVE_INFINITY },
    { stargazers_count: "42" },
  ])("returns invalid-payload for %j", (payload) => {
    expect(parseGitHubRepoStars(payload)).toEqual({
      status: "unavailable",
      reason: "invalid-payload",
    })
  })
})

describe("formatGitHubRepoStars", () => {
  it("returns null when unavailable", () => {
    expect(formatGitHubRepoStars(UNAVAILABLE_GITHUB_STARS)).toBeNull()
  })

  it("formats compact and exact counts when available", () => {
    expect(
      formatGitHubRepoStars({ status: "available", stargazersCount: 1_234 })
    ).toEqual({
      compact: "1.2k",
      exact: "1,234",
    })
  })
})

describe("getDifflyRepoStars", () => {
  const originalToken = process.env.GITHUB_TOKEN

  beforeEach(() => {
    cacheLifeMock.mockReset()
    cacheTagMock.mockReset()
    delete process.env.GITHUB_TOKEN
  })

  afterEach(() => {
    vi.unstubAllGlobals()

    if (originalToken === undefined) {
      delete process.env.GITHUB_TOKEN
    } else {
      process.env.GITHUB_TOKEN = originalToken
    }
  })

  it("returns available stars and sets hours cacheLife on 200 OK", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stargazers_count: 128 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    const result = await getDifflyRepoStars()

    expect(result).toEqual({ status: "available", stargazersCount: 128 })
    expect(cacheTagMock).toHaveBeenCalledWith("github-repo-stars")
    expect(cacheLifeMock).toHaveBeenCalledWith("hours")
    expect(fetchMock).toHaveBeenCalledWith(
      `https://api.github.com/repos/${DIFFLY_GITHUB_REPO.owner}/${DIFFLY_GITHUB_REPO.name}`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: "application/vnd.github+json",
          "User-Agent": "diffly-app",
          "X-GitHub-Api-Version": "2022-11-28",
        }),
      })
    )

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const requestHeaders = init.headers as Record<string, string>
    expect(requestHeaders.Authorization).toBeUndefined()
  })

  it("includes Authorization header when GITHUB_TOKEN is configured", async () => {
    process.env.GITHUB_TOKEN = "  ghp_test_token  "
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stargazers_count: 7 }), {
        status: 200,
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    await getDifflyRepoStars()

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const requestHeaders = init.headers as Record<string, string>
    expect(requestHeaders.Authorization).toBe("Bearer ghp_test_token")
  })

  it.each([403, 429])(
    "returns rate-limited and sets rate-limit cacheLife on HTTP %i",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response(null, { status }))
      )

      const result = await getDifflyRepoStars()

      expect(result).toEqual({ status: "unavailable", reason: "rate-limited" })
      expect(cacheLifeMock).toHaveBeenCalledWith({
        stale: 300,
        revalidate: 300,
        expire: 3600,
      })
    }
  )

  it("returns upstream-error and sets minutes cacheLife on HTTP 500", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 500 }))
    )

    const result = await getDifflyRepoStars()

    expect(result).toEqual({ status: "unavailable", reason: "upstream-error" })
    expect(cacheLifeMock).toHaveBeenCalledWith("minutes")
  })

  it("returns invalid-payload and sets minutes cacheLife when JSON shape is invalid", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ stargazers_count: "not-a-number" }), {
          status: 200,
        })
      )
    )

    const result = await getDifflyRepoStars()

    expect(result).toEqual({
      status: "unavailable",
      reason: "invalid-payload",
    })
    expect(cacheLifeMock).toHaveBeenCalledWith("minutes")
  })

  it("returns timeout when fetch rejects with a TimeoutError", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValue(
          new DOMException("The operation timed out.", "TimeoutError")
        )
    )

    const result = await getDifflyRepoStars()

    expect(result).toEqual({ status: "unavailable", reason: "timeout" })
    expect(cacheLifeMock).toHaveBeenCalledWith("minutes")
  })

  it("returns network-error when fetch rejects with a generic error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("fetch failed"))
    )

    const result = await getDifflyRepoStars()

    expect(result).toEqual({ status: "unavailable", reason: "network-error" })
    expect(cacheLifeMock).toHaveBeenCalledWith("minutes")
  })
})
