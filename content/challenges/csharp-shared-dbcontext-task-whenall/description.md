# Concurrent EF Core DbContext Access Across Task.WhenAll

## Description

A portal dashboard loader runs two EF queries on one injected context via concurrent tasks. The handler must return one dashboard with recent invoices and audit events.

## Threat Model

Authenticated users load dashboards repeatedly under normal portal traffic. Overlapping queries on the shared context can abort the request or yield inconsistent dashboard state.