"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useLocale } from "@/hooks/use-ui-locale"
import { isUiLocale, LOCALE_META, UI_LOCALES } from "@/lib/i18n/locale"

export function LanguageSwitcher({
  labels = "native",
  size = "default",
}: {
  labels?: "native" | "short"
  size?: "sm" | "default"
}) {
  const { locale, setLocale, t } = useLocale()

  return (
    <ToggleGroup
      type="single"
      value={locale}
      variant="outline"
      size={size}
      spacing={0}
      aria-label={t("common.language")}
      data-testid="language-switcher"
      onValueChange={(value) => {
        if (isUiLocale(value)) setLocale(value)
      }}
    >
      {UI_LOCALES.map((code) => (
        <ToggleGroupItem
          key={code}
          value={code}
          aria-label={LOCALE_META[code].label}
          data-testid={`language-option-${code}`}
        >
          {labels === "short"
            ? LOCALE_META[code].shortLabel
            : LOCALE_META[code].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
