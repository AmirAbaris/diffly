import { LANDING_PILLARS } from "@/lib/landing/content"

export function LandingPillars() {
  return (
    <section
      aria-labelledby="landing-pillars-heading"
      className="w-full"
      data-testid="landing-pillars"
    >
      <h2 id="landing-pillars-heading" className="sr-only">
        How Diffly works
      </h2>
      <ul className="flex w-full flex-col divide-y divide-border/60 border-y border-border/60">
        {LANDING_PILLARS.map((pillar) => (
          <li key={pillar.id} className="flex flex-col gap-2 py-5 text-center">
            <h3 className="text-sm font-medium tracking-tight text-balance text-foreground">
              {pillar.title}
            </h3>
            <p className="mx-auto max-w-md text-sm text-pretty text-muted-foreground">
              {pillar.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
