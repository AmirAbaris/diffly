# Catastrophic Backtracking ReDoS in Input Validation

## Description

Express registration middleware runs a regular expression test on each submitted username before provisioning. Callers should get a fast accept or reject decision for every registration attempt.

## Threat Model

An attacker chooses a long username string that fails the pattern. A single request can monopolize CPU and stall all other traffic on the process.