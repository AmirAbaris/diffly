import { enMessages } from "@/lib/i18n/messages/en"

export const LANDING_INTRO = enMessages.landing.intro

export type LandingHeroCopy = {
  readonly intro: string
  readonly primaryCta: string
  readonly secondaryCta: string
  readonly challengeOne: string
  readonly challengeOther: string
  readonly languageOne: string
  readonly languageOther: string
}

const DEFAULT_COPY: LandingHeroCopy = {
  intro: enMessages.landing.intro,
  primaryCta: enMessages.landing.primaryCta,
  secondaryCta: enMessages.landing.secondaryCta,
  challengeOne: enMessages.landing.challengeOne,
  challengeOther: enMessages.landing.challengeOther,
  languageOne: enMessages.landing.languageOne,
  languageOther: enMessages.landing.languageOther,
}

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

function quantity(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function formatCredibility(
  input: {
    readonly challengeCount: number
    readonly languageCount: number
  },
  copy: LandingHeroCopy
): string {
  return `${quantity(input.challengeCount, copy.challengeOne, copy.challengeOther)} · ${quantity(input.languageCount, copy.languageOne, copy.languageOther)} · MIT`
}

export function buildLandingHero(input: {
  readonly challengeCount: number
  readonly languageCount: number
  readonly copy?: LandingHeroCopy
}): LandingHero {
  const copy = input.copy ?? DEFAULT_COPY

  return {
    intro: copy.intro,
    primaryCta: {
      id: "challenges",
      label: copy.primaryCta,
      href: "/challenges",
    },
    secondaryCta: {
      id: "coach",
      label: copy.secondaryCta,
      href: "/coach",
    },
    credibility: formatCredibility(input, copy),
  }
}
