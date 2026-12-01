export const UI_LOCALES = ["en", "fa"] as const

export type UiLocale = (typeof UI_LOCALES)[number]

export type TextDirection = "ltr" | "rtl"

export type LocaleMeta = {
  locale: UiLocale
  htmlLang: string
  dir: TextDirection
  label: string
  shortLabel: string
}

export const UI_LOCALE_COOKIE = "diffly_ui_locale"

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

export const LOCALE_META: Record<UiLocale, LocaleMeta> = {
  en: {
    locale: "en",
    htmlLang: "en",
    dir: "ltr",
    label: "English",
    shortLabel: "EN",
  },
  fa: {
    locale: "fa",
    htmlLang: "fa",
    dir: "rtl",
    label: "فارسی",
    shortLabel: "فا",
  },
}

export function isUiLocale(value: unknown): value is UiLocale {
  return value === "en" || value === "fa"
}

export function parseUiLocale(value: unknown): UiLocale {
  return isUiLocale(value) ? value : "en"
}

export function readUiLocaleCookie(cookieHeader: string): UiLocale {
  if (!cookieHeader) return "en"

  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=")

    if (separator === -1) continue

    const name = part.slice(0, separator).trim()

    if (name !== UI_LOCALE_COOKIE) continue

    const raw = part.slice(separator + 1).trim()

    try {
      return parseUiLocale(decodeURIComponent(raw))
    } catch {
      return parseUiLocale(raw)
    }
  }

  return "en"
}

export function serializeUiLocaleCookie(locale: UiLocale): string {
  return `${UI_LOCALE_COOKIE}=${encodeURIComponent(locale)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}

export function localeBootScript(): string {
  return `(function(){try{var match=document.cookie.match(/(?:^|; )${UI_LOCALE_COOKIE}=([^;]*)/);var value=match?decodeURIComponent(match[1]):"";var fa=value==="fa";var root=document.documentElement;root.lang=fa?"fa":"en";root.dir=fa?"rtl":"ltr";}catch(e){}})();`
}
