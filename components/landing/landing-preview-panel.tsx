import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  LANDING_PREVIEW_LINES,
  type LandingPreviewLine,
} from "@/lib/landing/content"

const LINE_STYLES: Record<LandingPreviewLine["kind"], string> = {
  context: "text-muted-foreground",
  added: "bg-emerald-500/10 text-foreground",
  removed: "bg-rose-500/10 text-foreground",
  marker:
    "border-t border-border/60 pt-3 text-center text-xs text-pretty text-muted-foreground",
}

function PreviewLine({ line }: { readonly line: LandingPreviewLine }) {
  if (line.kind === "marker") {
    return (
      <p className={LINE_STYLES.marker} translate="no">
        {line.text}
      </p>
    )
  }

  return (
    <div
      className={`flex gap-3 rounded-sm px-2 py-0.5 font-mono text-[11px] leading-relaxed sm:text-xs ${LINE_STYLES[line.kind]}`}
      translate="no"
    >
      <span
        className="w-6 shrink-0 text-right text-muted-foreground tabular-nums"
        aria-hidden="true"
      >
        {line.lineNumber}
      </span>
      <code className="min-w-0 flex-1 break-all whitespace-pre">
        {line.text}
      </code>
    </div>
  )
}

export function LandingPreviewPanel() {
  return (
    <Card
      className="w-full text-left shadow-none"
      data-testid="landing-preview-panel"
    >
      <CardHeader className="border-b border-border/60">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="font-mono text-xs font-medium tracking-tight">
            payment-service · mutex-review
          </CardTitle>
          <Badge variant="outline" className="font-mono text-[10px]">
            rust
          </Badge>
        </div>
        <CardDescription className="text-pretty">
          A typical hunk—would you ship it?
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 pt-4">
        {LANDING_PREVIEW_LINES.map((line) => (
          <PreviewLine
            key={`${line.kind}-${line.lineNumber ?? line.text}`}
            line={line}
          />
        ))}
      </CardContent>
    </Card>
  )
}
