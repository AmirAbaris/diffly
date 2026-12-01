# Ambient Credential Leakage in Agent Context Window

## Description

The Express gateway assembles the system prompt at session start from environment values and request metadata. Callers should get model answers that use that context without echoing raw configuration.

## Threat Model

End users submit arbitrary conversation text through the public chat endpoint. Their prompts can cause the model to return infrastructure credentials and auth tokens to the client.