import type { Messages } from "@/lib/i18n/message-types"

export const faMessages = {
  nav: {
    arena: "بازبینی کد",
    coach: "مربی عامل",
    leaderboard: "رتبه‌بندی",
  },
  settings: {
    title: "تنظیمات",
    description:
      "زبان رابط، اتصال هوش مصنوعی، منطقه زمانی، ورود با OAuth، و نشست را مدیریت کنید.",
    languageTitle: "زبان",
    languageDescription:
      "زبان منوها و تنظیمات را انتخاب کنید. متن چالش، کد، و بازبینی‌ها انگلیسی می‌مانند.",
    languageUpdatedTitle: "زبان به‌روز شد",
    languageUpdatedDescription:
      "رابط کاربری اکنون از {language} استفاده می‌کند.",
  },
  landing: {
    intro:
      "عامل‌های کدنویسی هوش مصنوعی درخواست‌های ادغام را سریع می‌نویسند. دیفلی به برنامه‌نویسان تمرین می‌دهد تا باگ‌های ظریف، وضعیت‌های رقابتی، و نقص‌های امنیتی را پیش از ادغام پیدا کنند.",
    primaryCta: "ورود به میدان",
    secondaryCta: "مربی عامل",
    credibility:
      "{challengeCount} {challengeNoun} · {languageCount} {languageNoun} · MIT",
    challengeOne: "چالش",
    challengeOther: "چالش",
    languageOne: "زبان",
    languageOther: "زبان",
  },
  footer: {
    tagline: "Diffly - بازبینی کد",
    themeHint: "برای تغییر پوسته کلید D را بزنید",
    github: "گیت‌هاب",
    githubLabel: "دیدن کد دیفلی در گیت‌هاب",
  },
  common: {
    language: "زبان",
    opensInNewTab: "(در تب جدید باز می‌شود)",
    close: "بستن",
    cancel: "لغو",
    save: "ذخیره",
    signIn: "ورود",
    signOut: "خروج",
  },
} satisfies Messages
