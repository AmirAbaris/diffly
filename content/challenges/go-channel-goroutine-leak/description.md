# Goroutine Leak in Unbuffered Channel Consumer

## Description

A networking helper races mirror fetches by spawning workers that publish results on a shared channel and returns the first answer. Callers expect one fastest mirror response without holding extra workers alive.

## Threat Model

Edge traffic invokes the helper on every multi-region probe with a variable mirror list. Loser workers that keep sending can accumulate and consume memory until the process fails.