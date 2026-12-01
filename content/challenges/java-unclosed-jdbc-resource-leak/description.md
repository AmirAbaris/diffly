# Unclosed JDBC Connection and Statement Resource Leak

## Description

A billing repository loads recent ledger rows for an account through a JDBC data source. Each request must release database connections when the query finishes or fails.

## Threat Model

Any caller who triggers account lookups can force errors mid-query. Leaked handles can drain the pool and block other billing traffic.