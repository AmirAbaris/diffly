# Hardcoded Stripe Live Key in the Charge Client

## Description

The checkout charge client posts card payments through its request to the billing provider. Each charge should use a server-side credential that stays out of the source tree.

## Threat Model

Anyone with a copy of the service code or a deployed build can read the payment credential. That credential can create charges on the merchant account.
