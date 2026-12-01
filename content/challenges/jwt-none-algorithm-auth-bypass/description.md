# JWT None Algorithm & Key Confusion Authentication Bypass

## Description
Express authentication middleware reads the bearer token on protected routes before attaching the user. Only tokens with a valid signature may establish the session.

## Threat Model
The caller supplies the full bearer token string on each request. A crafted token can satisfy the middleware without holding the signing secret.