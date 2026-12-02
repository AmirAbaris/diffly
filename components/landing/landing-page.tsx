import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LandingPillars } from "@/components/landing/landing-pillars"
import { LandingPreviewPanel } from "@/components/landing/landing-preview-panel"
import type { LandingCta, LandingHero } from "@/lib/landing/hero"

export interface LandingPageProps {
  readonly hero: LandingHero
}

function HeroCta({
  cta,
  variant,
}: {
  readonly cta: LandingCta
  readonly variant: "default" | "outline"
}) {
  if (cta.external) {
    return (
      <Button asChild size="lg" variant={variant}>
        <a
          aria-label={`${cta.label} (opens in a new tab)`}
          href={cta.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          {cta.label}
        </a>
      </Button>
    )
  }

  return (
    <Button asChild size="lg" variant={variant}>
      <Link href={cta.href}>{cta.label}</Link>
    </Button>
  )
}

export function LandingPage({ hero }: LandingPageProps) {
  return (
    <main
      data-testid="diffly-landing-page"
      className="flex min-h-full w-full flex-1 justify-center px-4 pb-16 sm:px-6 sm:pb-24"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-10 py-14 text-center sm:max-w-2xl sm:gap-12 sm:py-20">
        <header className="flex flex-col items-center gap-4 sm:gap-5">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
            Code review arena
          </p>
          <h1 className="font-pixel text-5xl leading-none text-balance text-foreground sm:text-6xl lg:text-7xl">
            Diffly
          </h1>
          {hero.tagline ? (
            <p className="max-w-md text-base font-medium text-pretty text-foreground sm:text-lg">
              {hero.tagline}
            </p>
          ) : null}
          <p className="max-w-lg text-pretty text-muted-foreground">
            {hero.intro}
          </p>
        </header>

        <LandingPreviewPanel />

        <LandingPillars />

        <div className="flex w-full flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <HeroCta cta={hero.primaryCta} variant="default" />
            {hero.secondaryCta ? (
              <HeroCta cta={hero.secondaryCta} variant="outline" />
            ) : null}
          </div>
          {hero.credibility ? (
            <p className="text-sm text-muted-foreground tabular-nums">
              {hero.credibility}
            </p>
          ) : null}
        </div>
      </div>
    </main>
  )
}
