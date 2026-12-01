# Unsafe TypeNameHandling Deserialization in Agent Memory Store

## Description

The agent runtime restores checkpoints from shared storage when rebuilding the prior execution graph. Reloaded checkpoints should restore prior state without altering host security posture.

## Threat Model

Parties who poison shared checkpoint storage supply JSON with forged type metadata in payload fields. Hostile checkpoint data can run attacker code inside the agent process before validation runs.
