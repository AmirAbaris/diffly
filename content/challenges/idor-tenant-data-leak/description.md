# Insecure Direct Object Reference in Multi-Tenant API

## Description
A multi-tenant document service exposes a delete route that requires an active signed-in session. The route must remove only documents that belong to the caller's organization.

## Threat Model
An authenticated user chooses which document identifier appears on the delete request. Another organization's documents can be removed without authorization.