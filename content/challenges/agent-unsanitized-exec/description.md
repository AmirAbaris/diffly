# Unsanitized Autonomous Calculator Tool Execution

## Description

The agent calculator tool evaluates arithmetic strings produced during multi-step reasoning. Each evaluation should return a numeric result derived only from the submitted expression.

## Threat Model

Users or upstream model outputs supply the expression string passed into the calculator. Hostile expressions can execute arbitrary code under the same OS account as the agent worker.