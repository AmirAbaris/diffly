import { readdir } from "node:fs/promises"
import path from "node:path"
import type { Metadata } from "next"
import { LandingPage } from "@/components/landing/landing-page"
import { getUiLocale } from "@/lib/i18n/get-ui-locale"
import type { UiLocale } from "@/lib/i18n/locale"
import { translate } from "@/lib/i18n/translate"
import {
  buildLandingHero,
  LANDING_INTRO,
  type LandingHeroCopy,
} from "@/lib/landing/hero"
import { CHALLENGE_LANGUAGES } from "@/lib/languages/registry"

export const metadata: Metadata = {
  title: "Diffly · AI Code Review Arena",
  description: LANDING_INTRO,
}

export const instant = false

async function countChallengeBundles(): Promise<number> {
  const root = path.join(process.cwd(), "content", "challenges")
  const entries = await readdir(root, { withFileTypes: true })
  const directories = entries.filter((entry) => entry.isDirectory())
  const hasMeta = await Promise.all(
    directories.map(async (entry) => {
      const files = await readdir(path.join(root, entry.name))

      return files.includes("meta.yaml")
    })
  )

  return hasMeta.filter((present) => present).length
}

function landingCopy(locale: UiLocale): LandingHeroCopy {
  return {
    intro: translate(locale, "landing.intro"),
    primaryCta: translate(locale, "landing.primaryCta"),
    secondaryCta: translate(locale, "landing.secondaryCta"),
    challengeOne: translate(locale, "landing.challengeOne"),
    challengeOther: translate(locale, "landing.challengeOther"),
    languageOne: translate(locale, "landing.languageOne"),
    languageOther: translate(locale, "landing.languageOther"),
  }
}

export default async function RootPage() {
  const [challengeCount, locale] = await Promise.all([
    countChallengeBundles(),
    getUiLocale(),
  ])

  return (
    <LandingPage
      hero={buildLandingHero({
        challengeCount,
        languageCount: CHALLENGE_LANGUAGES.length,
        copy: landingCopy(locale),
      })}
    />
  )
}
