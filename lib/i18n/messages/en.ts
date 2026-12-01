export const enMessages = {
  nav: {
    arena: "Code Review Arena",
    coach: "Agent Coach",
    leaderboard: "Leaderboard",
  },
  settings: {
    title: "Settings",
    description:
      "Manage language, AI and agent connections, timezone preferences, connected OAuth providers, and your session.",
    languageTitle: "Language",
    languageDescription:
      "Choose the language for navigation and settings. Challenge text, code, and reviews stay in English.",
    languageUpdatedTitle: "Language updated",
    languageUpdatedDescription: "The interface now uses {language}.",
  },
  landing: {
    intro:
      "AI coding agents write pull requests fast. Diffly trains developers to catch the subtle bugs, race conditions, and security flaws before merge.",
    primaryCta: "Enter the arena",
    secondaryCta: "Agent Coach",
    credibility:
      "{challengeCount} {challengeNoun} · {languageCount} {languageNoun} · MIT",
    challengeOne: "challenge",
    challengeOther: "challenges",
    languageOne: "language",
    languageOther: "languages",
  },
  footer: {
    tagline: "Diffly - Code Review Arena",
    themeHint: 'Press "D" to toggle theme',
    github: "GitHub",
    githubLabel: "View Diffly source code on GitHub",
  },
  common: {
    language: "Language",
    opensInNewTab: "(opens in a new tab)",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    signIn: "Sign in",
    signOut: "Sign out",
  },
} as const
