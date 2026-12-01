# Server-Side Request Forgery in Webhook Dispatcher

## Description

The webhook dispatcher issues outbound POST requests to each customer's configured notification URL with event JSON. Only reachable customer endpoints should receive payment and billing payloads.

## Threat Model

A customer sets a destination that resolves to internal addresses or cloud metadata services. The worker will fetch those targets using server credentials and network placement.