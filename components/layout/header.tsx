import * as React from "react"
import { Suspense } from "react"
import { GitHubRepoLink } from "@/components/layout/github-repo-link"
import { Navbar, type NavbarProps } from "@/components/layout/navbar"
import { getDifflyRepoStars } from "@/lib/server/github-stars"

async function CachedGitHubRepoLink() {
  const stars = await getDifflyRepoStars()

  return <GitHubRepoLink stars={stars} />
}

export type HeaderProps = Omit<NavbarProps, "githubAction" | "githubStars">

export function Header(props: HeaderProps) {
  return (
    <Navbar
      {...props}
      githubAction={
        <Suspense fallback={<GitHubRepoLink />}>
          <CachedGitHubRepoLink />
        </Suspense>
      }
    />
  )
}
