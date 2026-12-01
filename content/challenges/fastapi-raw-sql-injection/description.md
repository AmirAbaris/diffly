# FastAPI Raw SQL Query String Interpolation

## Description

An admin search endpoint lists accounts by username or email through its query execution path. The filter must return only accounts that match the caller's query.

## Threat Model

A caller controls the search text on that endpoint. A bad filter can change accounts the caller did not name.
