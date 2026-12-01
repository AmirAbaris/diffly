# Async Race Condition in Non-Atomic Balance Transfer

## Description

The payment handler loads the sender wallet, logs an audit event, then updates sender and recipient balances for a transfer. Each accepted request should debit once and credit the recipient exactly one matching amount.

## Threat Model

One account holder fires several transfer requests at once with the same balance. Concurrent reads can approve multiple sends before any write lowers the available funds.