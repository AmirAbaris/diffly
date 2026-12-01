# Unchecked Integer Multiplication Overflow in Billing

## Description

The metering service computes invoice line totals from unit counts and micro-cent prices in release builds. Customers should pay the full dollar amount that matches measured API and compute usage.

## Threat Model

A tenant submits usage totals large enough to wrap integer products. The issued invoice can show a trivial charge far below real consumption.