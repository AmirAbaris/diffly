# Insecure Deserialization in Agent State Checkpoint

## Description

The agent checkpoint manager writes reasoning graph state to Redis and restores it on worker restart. Restored sessions should resume the same tool and memory state the agent had before the interruption.

## Threat Model

Anyone who can alter stored checkpoint bytes in the shared cache submits replacement blobs. Deserialized state can run attacker-chosen logic on the agent host with the worker process identity.