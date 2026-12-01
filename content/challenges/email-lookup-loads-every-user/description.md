# Email Lookup Loads Every User Before Filtering

## Description

The account lookup loads a user row by email for login and password reset. The caller should get that one account or an empty result.

## Threat Model

A caller supplies the email address to look up. A busy directory can stall this request and put heavy read load on the database.
