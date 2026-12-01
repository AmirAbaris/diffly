# UI locale cookie

Diffly chrome is English or Persian. The user picks one. Challenge titles, descriptions, code, hints, and reviews stay English.

## Choice

This is Shape A, with a limit from `cacheComponents`.

`UiLocale` is `"en"` or `"fa"`. `parseUiLocale` reads cookie text. Code after that trusts `UiLocale`. `LOCALE_META` stores `htmlLang`, `dir`, and the native name of each locale. The English and Persian catalogs share one shape. `MessageKey` comes from the English catalog. `translate` returns the string for the active locale, then the English string, then the key itself. A `{name}` token is replaced when the caller passes a value.

The stored preference is the cookie `diffly_ui_locale`.

The root layout stays static. A `cookies()` call there would block every prerendered route, including `app/challenges/[slug]`. The layout renders `lang="en"` and `dir="ltr"`. A blocking script reads the cookie and sets `lang` and `dir` before the rest of the body is parsed. `LocaleProvider` applies those values again after hydration. A language change writes the cookie, updates the document, and calls `router.refresh()` so server-rendered copy updates.

The landing page already exports `instant = false`, so it can read the cookie. Hero labels and the intro come from the catalogs. `lib/landing/hero.ts` still owns the links and the count line.

`ChallengeEnglishZone` wraps the challenge briefing. It sets `lang="en"` and `dir="ltr"`, and it uses Geist Sans again so Vazirmatn does not restyle the briefing.

The settings language card uses the timezone card layout. The control is a two-item toggle group. The navbar uses the same control with short labels.

`html[lang="fa"]` sets the body face to Vazirmatn. Geist Mono and the pixel wordmark stay on their own classes.

The first HTML for the navbar and footer is English, because those components sit in a static layout. The client render replaces the strings. Direction is already set by the script.

## Rejected

next-intl (Shape B). The package needs middleware, and the root layout would still read a cookie under `cacheComponents`. Two catalogs can live in typed modules.

Locale prefixes such as `/fa/...`. Links, metadata, and API rewrites would change. The preference belongs on the cookie.

A `user.locale` column. Guests use the switcher, and the user model has no locale field. A later login sync can write this cookie.

localStorage, as used for timezone. Timezone leaves `lang` and `dir` alone. A second store can drift from the cookie.

`cookies()` in the root layout, plus `instant = false` on that layout. The opt-out covers the whole tree during `next build`, and the arena route becomes a blocking render.

A select copied from the timezone card. Timezone is a long list. Language has two values. The shadcn rule for that size is a toggle group. The card chrome still matches.

## Arena grafts

Base is this Shape A layout. From the composer candidate: settings language toast, `common.opensInNewTab` through the landing hero, and a `landing.credibility` template. The boot script moved into `<head>`. Root `cookies()` and a localStorage mirror stayed out.

## Checks

`pnpm typecheck` passed.

`pnpm exec vitest run tests/frontend/i18n.test.ts tests/frontend/i18n-chrome.test.tsx tests/frontend/landing-page.test.tsx tests/frontend/navbar-github-link.test.tsx tests/frontend/account-pages.test.tsx tests/frontend/arena-state-fixes.test.tsx` passed. 6 files, 27 tests.

The UI work followed web-design-guidelines, building-components, vercel-composition-patterns, vercel-react-best-practices, and shadcn.
