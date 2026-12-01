import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { LandingCta, LandingHero } from "@/lib/landing/hero"

export interface LandingPageProps {
  readonly hero: LandingHero
}

function HeroCta({
  cta,
  variant,
  opensInNewTab,
}: {
  readonly cta: LandingCta
  readonly variant: "default" | "outline"
  readonly opensInNewTab: string
}) {
  if (cta.external) {
    return (
      <Button asChild size="lg" variant={variant}>
        <a
          aria-label={`${cta.label} ${opensInNewTab}`}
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
      className="flex min-h-full w-full flex-1 items-center px-4 sm:px-6"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex max-w-2xl flex-col items-start gap-6 py-16 sm:gap-8 sm:py-24">
          <h1 className="font-pixel text-6xl leading-none text-balance text-foreground sm:text-7xl lg:text-8xl">
            Diffly
          </h1>
          {hero.tagline ? (
            <p className="text-pretty text-muted-foreground">{hero.tagline}</p>
          ) : null}
          <p className="text-pretty text-muted-foreground">{hero.intro}</p>
          <div className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <HeroCta
                cta={hero.primaryCta}
                opensInNewTab={hero.opensInNewTab}
                variant="default"
              />
              {hero.secondaryCta ? (
                <HeroCta
                  cta={hero.secondaryCta}
                  opensInNewTab={hero.opensInNewTab}
                  variant="outline"
                />
              ) : null}
            </div>
            {hero.credibility ? (
              <p className="text-sm text-muted-foreground tabular-nums">
                {hero.credibility}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  )
}
