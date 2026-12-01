# Unsafe ObjectInputStream Deserialization in Agent Checkpoint

## Description

An agent runtime restores session checkpoints from a shared backend before resuming work. Restored state must match the saved agent session for that session id.

## Threat Model

An attacker who can write checkpoint blobs controls what the worker reads on restore. The worker may execute unintended logic while treating the payload as a valid session.