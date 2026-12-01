# Indirect Prompt Injection in Agent Document Processing Pipeline

## Description

The security review agent puts untrusted document text into the system prompt before the model call. Each run should return a risk summary without commands outside the approved review workflow.

## Threat Model

Authors embed instructions inside pull request bodies or linked documentation they control. Those lines can drive the agent to invoke privileged tools and send internal tokens off the trusted network.