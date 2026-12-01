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

export function SettingsLanguageCard() {
  const { t } = useLocale()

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
        <LanguageSwitcher labels="native" />
      </CardContent>
    </Card>
  )
}
