import { enMessages } from "@/lib/i18n/messages/en"
import type { UiLocale } from "@/lib/i18n/locale"
import { translate } from "@/lib/i18n/translate"

export const LANDING_INTRO = enMessages.landing.intro

export type LandingHeroCopy = {
  readonly intro: string
  readonly primaryCta: string
  readonly secondaryCta: string
  readonly opensInNewTab: string
  readonly challengeOne: string
  readonly challengeOther: string
  readonly languageOne: string
  readonly languageOther: string
  readonly credibilityTemplate: string
}

const DEFAULT_COPY: LandingHeroCopy = {
  intro: enMessages.landing.intro,
  primaryCta: enMessages.landing.primaryCta,
  secondaryCta: enMessages.landing.secondaryCta,
  opensInNewTab: enMessages.common.opensInNewTab,
  challengeOne: enMessages.landing.challengeOne,
  challengeOther: enMessages.landing.challengeOther,
  languageOne: enMessages.landing.languageOne,
  languageOther: enMessages.landing.languageOther,
  credibilityTemplate: enMessages.landing.credibility,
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
  readonly opensInNewTab: string
}

function quantityNoun(
  count: number,
  singular: string,
  plural: string
): string {
  return count === 1 ? singular : plural
}

function formatCredibility(
  input: {
    readonly challengeCount: number
    readonly languageCount: number
  },
  copy: LandingHeroCopy
): string {
  return copy.credibilityTemplate
    .replaceAll("{challengeCount}", String(input.challengeCount))
    .replaceAll(
      "{challengeNoun}",
      quantityNoun(
        input.challengeCount,
        copy.challengeOne,
        copy.challengeOther
      )
    )
    .replaceAll("{languageCount}", String(input.languageCount))
    .replaceAll(
      "{languageNoun}",
      quantityNoun(input.languageCount, copy.languageOne, copy.languageOther)
    )
}

export function landingCopyForLocale(locale: UiLocale): LandingHeroCopy {
  return {
    intro: translate(locale, "landing.intro"),
    primaryCta: translate(locale, "landing.primaryCta"),
    secondaryCta: translate(locale, "landing.secondaryCta"),
    opensInNewTab: translate(locale, "common.opensInNewTab"),
    challengeOne: translate(locale, "landing.challengeOne"),
    challengeOther: translate(locale, "landing.challengeOther"),
    languageOne: translate(locale, "landing.languageOne"),
    languageOther: translate(locale, "landing.languageOther"),
    credibilityTemplate: translate(locale, "landing.credibility"),
  }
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
    opensInNewTab: copy.opensInNewTab,
  }
}
