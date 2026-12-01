# Login Succeeds When the Password Does Not Match

## Description

The login helper checks a stored account before opening a session for that email. A matching password should return success and the account id.

## Threat Model

A caller submits an email and a password to the login helper. A wrong password can still open that account session.
