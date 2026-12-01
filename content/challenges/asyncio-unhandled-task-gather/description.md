# Unhandled Concurrency Exceptions in asyncio.gather Multi-Agent Pipeline

## Description

The review orchestrator launches linter, scanner, and checker agents together via async gather and waits for all to finish. Callers should get one combined report or a clear failure when any analyzer breaks.

## Threat Model

Faulty analyzer tasks raise errors while sibling coroutines keep running. Orphaned work can hold database connections and memory after the parent request already returned an error.