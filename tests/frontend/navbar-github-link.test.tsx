import * as React from "react"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { GitHubRepoLink } from "@/components/layout/github-repo-link"
import { DIFFLY_GITHUB_REPO } from "@/lib/github/repo-stars"

vi.mock("@/components/layout/nav-stats", () => ({
  NavStats: () => <div data-testid="nav-stats-stub" />,
}))

vi.mock("@/components/layout/user-nav", () => ({
  UserNav: () => <div data-testid="user-nav-stub" />,
}))

import { Navbar } from "@/components/layout/navbar"

describe("GitHubRepoLink", () => {
  afterEach(() => {
    cleanup()
  })

  it("renders icon-only link without star badge when stars are unavailable", () => {
    render(<GitHubRepoLink />)

    const link = screen.getByTestId("navbar-github-link")
    expect(link).toHaveAttribute("href", DIFFLY_GITHUB_REPO.url)
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(link).toHaveAttribute(
      "aria-label",
      "View Diffly source code on GitHub"
    )
    expect(screen.queryByTestId("navbar-github-stars")).toBeNull()
  })

  it("uses singular star label for a single star", () => {
    render(
      <GitHubRepoLink stars={{ status: "available", stargazersCount: 1 }} />
    )

    const link = screen.getByTestId("navbar-github-link")
    const badge = screen.getByTestId("navbar-github-stars")

    expect(link).toHaveAttribute(
      "aria-label",
      "View Diffly source code on GitHub (1 star)"
    )
    expect(link).toHaveAttribute("title", "1 star on GitHub")
    expect(badge).toHaveTextContent("1")
    expect(badge).toHaveAttribute("aria-hidden", "true")
  })

  it("renders compact count with tabular-nums and exact count in accessible labels", () => {
    render(
      <GitHubRepoLink stars={{ status: "available", stargazersCount: 1234 }} />
    )

    const link = screen.getByTestId("navbar-github-link")
    const badge = screen.getByTestId("navbar-github-stars")

    expect(link).toHaveAttribute(
      "aria-label",
      "View Diffly source code on GitHub (1,234 stars)"
    )
    expect(link).toHaveAttribute("title", "1,234 stars on GitHub")
    expect(badge).toHaveTextContent("1.2k")
    expect(badge.className).toContain("tabular-nums")
  })
})

describe("Navbar GitHub stars integration", () => {
  afterEach(() => {
    cleanup()
  })

  it("renders GitHub star count when passed via githubStars", () => {
    render(
      <Navbar githubStars={{ status: "available", stargazersCount: 42 }} />
    )

    expect(screen.getByTestId("navbar-github-link")).toBeInTheDocument()
    expect(screen.getByTestId("navbar-github-stars")).toHaveTextContent("42")
  })
})
