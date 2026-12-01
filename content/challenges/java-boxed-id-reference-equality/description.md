# Boxed Long Reference Equality Bug in Authorization Check

## Description

A document access guard returns a document only after it checks the caller. The caller may read it when they own it or hold the platform admin role.

## Threat Model

Any signed-in user can request a document by id. A wrong check can deny a caller who owns that document.