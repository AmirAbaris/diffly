# Floating Point Precision Loss in Financial Ledger

## Description

A payment billing service totals merchant volumes, tax, and fees with binary floating-point math on the payout path. Finance expects statement totals that match ledger postings and bank transfers.

## Threat Model

Month-end jobs aggregate tens of thousands of merchant transactions across many decimal rates. Tiny representation gaps can compound into reconciliation drift across tax, bank, and internal books.