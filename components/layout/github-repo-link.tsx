import * as React from "react"
import { Star } from "lucide-react"
import { GitHubIcon } from "@/components/brand/github-icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DIFFLY_GITHUB_REPO,
  UNAVAILABLE_GITHUB_STARS,
  formatGitHubRepoStars,
  type GitHubRepoStars,
} from "@/lib/github/repo-stars"
import { cn } from "@/lib/utils"

export interface GitHubRepoLinkProps {
  readonly stars?: GitHubRepoStars
  readonly className?: string
}

export function GitHubRepoLink({
  stars = UNAVAILABLE_GITHUB_STARS,
  className,
}: GitHubRepoLinkProps) {
  const formatted = formatGitHubRepoStars(stars)

  if (stars.status === "unavailable" || !formatted) {
    return (
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className={cn(
          "hidden text-muted-foreground hover:text-foreground sm:inline-flex",
          className
        )}
      >
        <a
          href={DIFFLY_GITHUB_REPO.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Diffly source code on GitHub"
          data-testid="navbar-github-link"
        >
          <GitHubIcon />
        </a>
      </Button>
    )
  }

  const starLabel = stars.stargazersCount === 1 ? "star" : "stars"

  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className={cn(
        "hidden gap-1.5 px-2 text-muted-foreground hover:text-foreground sm:inline-flex",
        className
      )}
    >
      <a
        href={DIFFLY_GITHUB_REPO.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View Diffly source code on GitHub (${formatted.exact} ${starLabel})`}
        title={`${formatted.exact} ${starLabel} on GitHub`}
        data-testid="navbar-github-link"
      >
        <GitHubIcon data-icon="inline-start" />
        <Badge
          variant="secondary"
          size="sm"
          aria-hidden="true"
          data-testid="navbar-github-stars"
          className="gap-1 font-mono text-foreground tabular-nums"
        >
          <Star aria-hidden="true" />
          <span>{formatted.compact}</span>
        </Badge>
      </a>
    </Button>
  )
}
