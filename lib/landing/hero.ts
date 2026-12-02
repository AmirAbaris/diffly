import { LANDING_TAGLINE } from "@/lib/landing/content"

export const LANDING_INTRO =
  "AI coding agents write pull requests fast. Diffly trains developers to catch the subtle bugs, race conditions, and security flaws before merge."

export type LandingCta = {
  readonly id: string
  readonly label: string
  readonly href: string
  readonly external?: boolean
}

export type LandingHero = {
  readonly intro: string
  readonly tagline?: string
  readonly primaryCta: LandingCta
  readonly secondaryCta?: LandingCta
  readonly credibility?: string
}

function quantity(count: number, singular: string): string {
  const noun = count === 1 ? singular : `${singular}s`

  return `${count} ${noun}`
}

function formatCredibility(input: {
  readonly challengeCount: number
  readonly languageCount: number
}): string {
  return `${quantity(input.challengeCount, "challenge")} · ${quantity(input.languageCount, "language")} · MIT`
}

export function buildLandingHero(input: {
  readonly challengeCount: number
  readonly languageCount: number
}): LandingHero {
  return {
    intro: LANDING_INTRO,
    tagline: LANDING_TAGLINE,
    primaryCta: {
      id: "challenges",
      label: "Enter the arena",
      href: "/challenges",
    },
    secondaryCta: {
      id: "coach",
      label: "Agent Coach",
      href: "/coach",
    },
    credibility: formatCredibility(input),
  }
}
