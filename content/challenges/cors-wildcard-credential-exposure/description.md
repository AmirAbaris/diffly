# CORS Wildcard Origin with Credential Exposure

## Description

The FastAPI app sets cross-origin middleware so browser clients can reach account and billing routes in development. Signed-in users should manage profile data only through credentialed sessions from approved web apps.

## Threat Model

A site operator hosts a page that triggers the victim browser to call the API with stored cookies. Responses can expose private profile fields and billing tokens to scripts on the attacker origin.