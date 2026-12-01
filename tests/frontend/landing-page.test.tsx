import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LandingPage } from "@/components/landing/landing-page"
import { buildLandingFacts } from "@/lib/landing/facts"

const INTRO =
  "AI coding agents write pull requests fast. Diffly trains developers to catch the subtle bugs, race conditions, and security flaws before merge."

const FACTS = buildLandingFacts({
  challengeCount: 36,
  languageCount: 6,
})

describe("LandingPage", () => {
  it("renders the Diffly heading and the intro sentence", () => {
    render(<LandingPage facts={FACTS} />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Diffly" })
    ).toBeInTheDocument()
    expect(screen.getByText(INTRO)).toBeInTheDocument()
  })

  it("renders the five fact labels for the given counts", () => {
    expect(FACTS.map((fact) => fact.label)).toEqual([
      "36 Curated Challenges",
      "6 Languages",
      "Automated Scoring",
      "AI Coach (BYOK)",
      "MIT License",
    ])

    render(<LandingPage facts={FACTS} />)

    expect(screen.getByText("36 Curated Challenges")).toBeInTheDocument()
    expect(screen.getByText("6 Languages")).toBeInTheDocument()
    expect(screen.getByText("Automated Scoring")).toBeInTheDocument()
    expect(screen.getByText("AI Coach (BYOK)")).toBeInTheDocument()
    expect(screen.getByText("MIT License")).toBeInTheDocument()
  })

  it("links challenges and coach internally and the license externally", () => {
    render(<LandingPage facts={FACTS} />)

    expect(
      screen.getByRole("link", { name: "36 Curated Challenges" })
    ).toHaveAttribute("href", "/challenges")
    expect(
      screen.getByRole("link", { name: "AI Coach (BYOK)" })
    ).toHaveAttribute("href", "/coach")

    const license = screen.getByRole("link", { name: "MIT License" })

    expect(license).toHaveAttribute(
      "href",
      "https://github.com/AmirAbaris/diffly/blob/main/LICENSE"
    )
    expect(license).toHaveAttribute("rel", "noopener noreferrer")
    expect(
      screen.queryByRole("link", { name: "6 Languages" })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("link", { name: "Automated Scoring" })
    ).not.toBeInTheDocument()
  })

  it("does not render the sandbox, shader, or taxonomy", () => {
    render(<LandingPage facts={FACTS} />)

    expect(
      screen.queryByTestId("reactive-shader-stage")
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId("interactive-diff-sandbox")
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId("landing-taxonomy-section")
    ).not.toBeInTheDocument()
    expect(screen.queryByTestId("vgpu-shader-canvas")).not.toBeInTheDocument()
    expect(screen.queryByTestId("sandbox-diff-line-1")).not.toBeInTheDocument()
  })
})
