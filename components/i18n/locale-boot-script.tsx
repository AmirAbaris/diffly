import { localeBootScript } from "@/lib/i18n/locale"

export function LocaleBootScript() {
  return (
    <script
      id="diffly-locale-boot"
      dangerouslySetInnerHTML={{ __html: localeBootScript() }}
    />
  )
}
