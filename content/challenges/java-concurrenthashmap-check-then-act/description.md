# Non-Atomic Check-Then-Act Race on ConcurrentHashMap

## Description

A payment webhook handler records each transfer event in memory before settling the ledger. Each idempotency key must produce at most one settlement.

## Threat Model

The payment provider may deliver the same event on many threads at once. The ledger can credit or debit the same transfer more than once.