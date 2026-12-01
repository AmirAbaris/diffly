# SQL Injection via Interpolated String in EF Core FromSqlRaw

## Description

A billing repository loads invoice pages through raw SQL composition with tenant scope and optional status text from the caller. List endpoints should return only invoices that belong to the authenticated tenant.

## Threat Model

Signed-in tenants may submit arbitrary status filter strings on search requests. Crafted filter text can widen the result set beyond the caller's own billing data.