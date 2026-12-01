import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LandingPage } from "@/components/landing/landing-page"
import {
  buildLandingHero,
  landingCopyForLocale,
} from "@/lib/landing/hero"

const INTRO =
  "AI coding agents write pull requests fast. Diffly trains developers to catch the subtle bugs, race conditions, and security flaws before merge."

const HERO = buildLandingHero({
  challengeCount: 36,
  languageCount: 6,
})

describe("LandingPage", () => {
  it("renders Diffly, the intro, and two actions without slide caption or chips", () => {
    render(<LandingPage hero={HERO} />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Diffly" })
    ).toBeInTheDocument()
    expect(screen.getByText(INTRO)).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Enter the arena" })
    ).toHaveAttribute("href", "/challenges")
    expect(screen.getByRole("link", { name: "Agent Coach" })).toHaveAttribute(
      "href",
      "/coach"
    )
    expect(
      screen.getByText("36 challenges · 6 languages · MIT")
    ).toBeInTheDocument()
    expect(
      screen.queryByText("Open-source code review arena")
    ).not.toBeInTheDocument()
    expect(screen.queryByText("36 Curated Challenges")).not.toBeInTheDocument()
    expect(screen.queryByText("Automated Scoring")).not.toBeInTheDocument()
    expect(screen.queryByText("AI Coach (BYOK)")).not.toBeInTheDocument()
    expect(screen.queryByText("MIT License")).not.toBeInTheDocument()
  })

  it("pluralizes a single challenge and language", () => {
    expect(
      buildLandingHero({ challengeCount: 1, languageCount: 1 }).credibility
    ).toBe("1 challenge · 1 language · MIT")
  })

  it("builds Persian credibility from the catalog template", () => {
    expect(
      buildLandingHero({
        challengeCount: 2,
        languageCount: 1,
        copy: landingCopyForLocale("fa"),
      }).credibility
    ).toBe("2 چالش · 1 زبان · MIT")
  })

  it("renders a supplied tagline and omits absent optional fields", () => {
    render(
      <LandingPage
        hero={{
          intro: "Custom intro.",
          tagline: "Sentence case tagline.",
          opensInNewTab: HERO.opensInNewTab,
          primaryCta: {
            id: "challenges",
            label: "Enter the arena",
            href: "/challenges",
          },
        }}
      />
    )

    expect(screen.getByText("Sentence case tagline.")).toBeInTheDocument()
    expect(screen.getByText("Custom intro.")).toBeInTheDocument()
    expect(
      screen.queryByRole("link", { name: "Agent Coach" })
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/MIT/)).not.toBeInTheDocument()
  })

  it("opens an external action in a new tab", () => {
    render(
      <LandingPage
        hero={{
          intro: INTRO,
          opensInNewTab: HERO.opensInNewTab,
          primaryCta: HERO.primaryCta,
          secondaryCta: {
            id: "github",
            label: "View source",
            href: "https://github.com/AmirAbaris/diffly",
            external: true,
          },
        }}
      />
    )

    const source = screen.getByRole("link", {
      name: "View source (opens in a new tab)",
    })

    expect(source).toHaveAttribute(
      "href",
      "https://github.com/AmirAbaris/diffly"
    )
    expect(source).toHaveAttribute("target", "_blank")
    expect(source).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("does not render the sandbox, shader, or taxonomy", () => {
    render(<LandingPage hero={HERO} />)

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
