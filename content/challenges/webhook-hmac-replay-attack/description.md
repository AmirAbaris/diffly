# Broken Replay Attack Protection in Webhook HMAC Verifier

## Description

The payment webhook handler verifies an HMAC digest over the request body before applying ledger updates. Each delivered event should change balances and inventory exactly once.

## Threat Model

Someone with a copy of a past signed request can resubmit it hours later. Duplicate submissions can credit accounts and ship goods without a new purchase.