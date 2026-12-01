export interface LandingFact {
  readonly id: string
  readonly label: string
  readonly href?: string
}

export const LANDING_INTRO =
  "AI coding agents write pull requests fast. Diffly trains developers to catch the subtle bugs, race conditions, and security flaws before merge."

const LICENSE_HREF = "https://github.com/AmirAbaris/diffly/blob/main/LICENSE"

export function buildLandingFacts(input: {
  readonly challengeCount: number
  readonly languageCount: number
}): readonly LandingFact[] {
  return [
    {
      id: "challenges",
      label: `${input.challengeCount} Curated Challenges`,
      href: "/challenges",
    },
    {
      id: "languages",
      label: `${input.languageCount} Languages`,
    },
    {
      id: "scoring",
      label: "Automated Scoring",
    },
    {
      id: "coach",
      label: "AI Coach (BYOK)",
      href: "/coach",
    },
    {
      id: "license",
      label: "MIT License",
      href: LICENSE_HREF,
    },
  ]
}
