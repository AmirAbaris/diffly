"use client"

import { Languages } from "lucide-react"
import { LanguageSwitcher } from "@/components/i18n/language-switcher"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useLocale } from "@/hooks/use-ui-locale"
import { toast } from "@/hooks/use-toast"
import { LOCALE_META, type UiLocale } from "@/lib/i18n/locale"

export function SettingsLanguageCard() {
  const { t } = useLocale()

  const handleLocaleChange = (nextLocale: UiLocale) => {
    toast({
      title: t("settings.languageUpdatedTitle"),
      description: t("settings.languageUpdatedDescription", {
        language: LOCALE_META[nextLocale].label,
      }),
      variant: "success",
    })
  }

  return (
    <Card data-testid="settings-language-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Languages
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span>{t("settings.languageTitle")}</span>
        </CardTitle>
        <CardDescription className="text-xs">
          {t("settings.languageDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LanguageSwitcher labels="native" onLocaleChange={handleLocaleChange} />
      </CardContent>
    </Card>
  )
}
