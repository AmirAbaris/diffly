import * as React from "react"
import { cn } from "@/lib/utils"

export function ChallengeEnglishZone({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-challenge-english=""
      className={cn(className)}
      {...props}
      lang="en"
      dir="ltr"
    />
  )
}
