# Unbounded Channel Buffer and Memory Exhaustion

## Description

The telemetry daemon forwards sensor events through an async channel from ingestion tasks into a disk batching worker. The service should buffer spikes briefly and still persist every event without crashing.

## Threat Model

An edge device or spoofed source floods readings faster than disk writes complete. Queued messages can grow until the host reclaims memory by killing the process.