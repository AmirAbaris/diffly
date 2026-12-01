import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"
import { ChallengeEnglishZone } from "@/components/i18n/challenge-english-zone"
import { LanguageSwitcher } from "@/components/i18n/language-switcher"
import { UI_LOCALE_COOKIE } from "@/lib/i18n/locale"

afterEach(() => {
  cleanup()
  document.cookie = `${UI_LOCALE_COOKIE}=; Max-Age=0`
  document.documentElement.lang = "en"
  document.documentElement.dir = "ltr"
})

describe("ChallengeEnglishZone", () => {
  it("keeps challenge content in an LTR English subtree", () => {
    render(
      <div lang="fa" dir="rtl">
        <ChallengeEnglishZone>
          <p>race condition</p>
        </ChallengeEnglishZone>
      </div>
    )

    const zone = screen.getByText("race condition").parentElement

    expect(zone).toHaveAttribute("lang", "en")
    expect(zone).toHaveAttribute("dir", "ltr")
  })
})

describe("LanguageSwitcher", () => {
  it("writes the locale cookie and flips document direction", async () => {
    const user = userEvent.setup()

    render(<LanguageSwitcher labels="short" />)

    expect(screen.getByTestId("language-option-en")).toHaveTextContent("EN")
    expect(screen.getByTestId("language-option-fa")).toHaveTextContent("فا")

    await user.click(screen.getByTestId("language-option-fa"))

    expect(document.cookie).toContain(`${UI_LOCALE_COOKIE}=fa`)
    expect(document.documentElement.lang).toBe("fa")
    expect(document.documentElement.dir).toBe("rtl")
    expect(screen.getByTestId("language-option-fa")).toHaveAttribute(
      "data-state",
      "on"
    )
  })

  it("hydrates React locale state from an existing cookie", async () => {
    document.cookie = `${UI_LOCALE_COOKIE}=fa`
    document.documentElement.lang = "en"
    document.documentElement.dir = "ltr"

    const { hydrateUiLocaleFromCookie } = await import(
      "@/lib/i18n/locale-store"
    )

    render(<LanguageSwitcher labels="short" />)
    hydrateUiLocaleFromCookie()

    expect(screen.getByTestId("language-option-fa")).toHaveAttribute(
      "data-state",
      "on"
    )
    expect(document.documentElement.lang).toBe("fa")
    expect(document.documentElement.dir).toBe("rtl")
  })
})
