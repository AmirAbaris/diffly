import Link from "next/link"
import { DifflyLogo } from "@/components/brand/diffly-logo"
import { Badge } from "@/components/ui/badge"
import { LANDING_INTRO, type LandingFact } from "@/lib/landing/facts"

export interface LandingPageProps {
  readonly facts: readonly LandingFact[]
}

function isExternalHref(href: string): boolean {
  return href.startsWith("https://") || href.startsWith("http://")
}

export function LandingPage({ facts }: LandingPageProps) {
  return (
    <main
      data-testid="diffly-landing-page"
      className="flex min-h-full w-full flex-1 items-center px-4 sm:px-6"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex max-w-2xl flex-col items-start gap-8 py-16 sm:py-24">
          <DifflyLogo className="size-8 text-muted-foreground" />
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Open-source code review arena
          </p>
          <h1 className="font-pixel text-6xl leading-none text-balance text-foreground sm:text-7xl lg:text-8xl">
            Diffly
          </h1>
          <p className="text-pretty text-muted-foreground">{LANDING_INTRO}</p>
          <ul className="flex flex-wrap gap-2">
            {facts.map((fact) => (
              <li key={fact.id}>
                {fact.href ? (
                  <Badge variant="outline" asChild className="rounded-full">
                    {isExternalHref(fact.href) ? (
                      <a
                        href={fact.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {fact.label}
                      </a>
                    ) : (
                      <Link href={fact.href}>{fact.label}</Link>
                    )}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="rounded-full">
                    {fact.label}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
