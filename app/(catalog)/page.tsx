import { readdir } from "node:fs/promises"
import path from "node:path"
import type { Metadata } from "next"
import { LandingPage } from "@/components/landing/landing-page"
import { getUiLocale } from "@/lib/i18n/get-ui-locale"
import {
  buildLandingHero,
  LANDING_INTRO,
  landingCopyForLocale,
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
        copy: landingCopyForLocale(locale),
      })}
    />
  )
}
