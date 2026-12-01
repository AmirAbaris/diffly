import type { UiLocale } from "@/lib/i18n/locale"
import type { MessageKey, Messages } from "@/lib/i18n/message-types"
import { enMessages } from "@/lib/i18n/messages/en"
import { faMessages } from "@/lib/i18n/messages/fa"

export type { MessageKey, Messages, Translate } from "@/lib/i18n/message-types"

export type MessageTree = {
  readonly [key: string]: string | MessageTree
}

const CATALOGS: Record<UiLocale, Messages> = {
  en: enMessages,
  fa: faMessages,
}

export function lookupMessage(
  tree: MessageTree,
  key: string
): string | undefined {
  let node: string | MessageTree = tree

  for (const part of key.split(".")) {
    if (typeof node === "string" || !Object.hasOwn(node, part)) {
      return undefined
    }

    const next: string | MessageTree | undefined = node[part]

    if (next === undefined) return undefined

    node = next
  }

  return typeof node === "string" ? node : undefined
}

export function interpolate(
  template: string,
  values?: Record<string, string | number>
): string {
  if (!values) return template

  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]

    return value === undefined ? match : String(value)
  })
}

export function resolveTranslation(
  locale: UiLocale,
  key: string,
  values: Record<string, string | number> | undefined,
  catalogs: Record<UiLocale, MessageTree>
): string {
  const template =
    lookupMessage(catalogs[locale], key) ??
    lookupMessage(catalogs.en, key) ??
    key

  return interpolate(template, values)
}

export function translate(
  locale: UiLocale,
  key: MessageKey,
  values?: Record<string, string | number>
): string {
  return resolveTranslation(locale, key, values, CATALOGS)
}
