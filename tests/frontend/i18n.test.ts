import { describe, expect, it } from "vitest"
import {
  LOCALE_META,
  localeBootScript,
  parseUiLocale,
  readUiLocaleCookie,
  UI_LOCALE_COOKIE,
} from "@/lib/i18n/locale"
import { enMessages } from "@/lib/i18n/messages/en"
import { faMessages } from "@/lib/i18n/messages/fa"
import {
  lookupMessage,
  resolveTranslation,
  translate,
  type MessageKey,
  type MessageTree,
} from "@/lib/i18n/translate"

function leafKeys(tree: MessageTree, prefix = ""): MessageKey[] {
  const keys: MessageKey[] = []

  for (const [part, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${part}` : part

    if (typeof value === "string") {
      keys.push(path as MessageKey)
      continue
    }

    keys.push(...leafKeys(value, path))
  }

  return keys
}

describe("parseUiLocale", () => {
  it("accepts the two product locales", () => {
    expect(parseUiLocale("en")).toBe("en")
    expect(parseUiLocale("fa")).toBe("fa")
  })

  it("falls back to English for anything else", () => {
    expect(parseUiLocale(undefined)).toBe("en")
    expect(parseUiLocale(null)).toBe("en")
    expect(parseUiLocale("")).toBe("en")
    expect(parseUiLocale("FA")).toBe("en")
    expect(parseUiLocale("fa-IR")).toBe("en")
    expect(parseUiLocale("de")).toBe("en")
    expect(parseUiLocale(1)).toBe("en")
  })
})

describe("readUiLocaleCookie", () => {
  it("reads the locale cookie and ignores neighbors", () => {
    expect(readUiLocaleCookie("")).toBe("en")
    expect(readUiLocaleCookie("theme=dark")).toBe("en")
    expect(readUiLocaleCookie(`${UI_LOCALE_COOKIE}=fa`)).toBe("fa")
    expect(readUiLocaleCookie(`theme=dark; ${UI_LOCALE_COOKIE}=en`)).toBe("en")
    expect(readUiLocaleCookie(`${UI_LOCALE_COOKIE}=fa; theme=dark`)).toBe("fa")
  })

  it("decodes the value and rejects unknown locales", () => {
    expect(readUiLocaleCookie(`${UI_LOCALE_COOKIE}=%66%61`)).toBe("fa")
    expect(readUiLocaleCookie(`${UI_LOCALE_COOKIE}=de`)).toBe("en")
    expect(readUiLocaleCookie(`${UI_LOCALE_COOKIE}=%`)).toBe("en")
    expect(readUiLocaleCookie("diffly_ui_locale")).toBe("en")
  })
})

describe("locale boot script", () => {
  it("applies the same locale the parser accepts", () => {
    const apply = (value: string) => {
      document.cookie = `${UI_LOCALE_COOKIE}=${value}`
      new Function(localeBootScript())()

      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
      }
    }

    for (const value of ["fa", "en", "nope", ""]) {
      const parsed = parseUiLocale(value)
      const meta = LOCALE_META[parsed]
      const applied = apply(value)

      expect(applied.lang).toBe(meta.htmlLang)
      expect(applied.dir).toBe(meta.dir)
    }

    document.cookie = `${UI_LOCALE_COOKIE}=; Max-Age=0`
  })
})

describe("translate", () => {
  it("resolves English and Persian copy for the same key", () => {
    expect(translate("en", "nav.arena")).toBe("Code Review Arena")
    expect(translate("fa", "nav.arena")).toBe("بازبینی کد")
    expect(translate("en", "landing.primaryCta")).toBe("Enter the arena")
    expect(translate("fa", "landing.primaryCta")).toBe("ورود به میدان")
    expect(translate("fa", "common.language")).not.toBe(
      translate("en", "common.language")
    )
  })

  it("gives every English message a non-empty Persian message", () => {
    for (const key of leafKeys(enMessages)) {
      const english = lookupMessage(enMessages, key)
      const persian = lookupMessage(faMessages, key)

      expect(english).toEqual(expect.any(String))
      expect(persian).toEqual(expect.any(String))
      expect(persian?.length).toBeGreaterThan(0)
      expect(translate("en", key)).toBe(english)
      expect(translate("fa", key)).toBe(persian)
    }
  })

  it("falls back to English, then to the key, and interpolates values", () => {
    const catalogs = {
      en: { common: { count: "{count} open" } },
      fa: { common: {} },
    }

    expect(
      resolveTranslation("fa", "common.count", { count: 2 }, catalogs)
    ).toBe("2 open")
    expect(
      resolveTranslation("en", "common.count", { count: 1, extra: 9 }, catalogs)
    ).toBe("1 open")
    expect(resolveTranslation("fa", "missing.key", undefined, catalogs)).toBe(
      "missing.key"
    )
    expect(resolveTranslation("en", "common.count", undefined, catalogs)).toBe(
      "{count} open"
    )
  })
})
