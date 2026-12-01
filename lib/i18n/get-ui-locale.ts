import { cookies } from "next/headers"
import {
  UI_LOCALE_COOKIE,
  parseUiLocale,
  type UiLocale,
} from "@/lib/i18n/locale"

export async function getUiLocale(): Promise<UiLocale> {
  const jar = await cookies()

  return parseUiLocale(jar.get(UI_LOCALE_COOKIE)?.value)
}
