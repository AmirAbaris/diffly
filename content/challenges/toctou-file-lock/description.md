# Time-of-Check to Time-of-Use Race in File Lock

## Description

The background daemon uses a filesystem lockfile: it stats the path then creates the file when absent before starting work. Operators expect at most one live daemon per deployment.

## Threat Model

Two processes can start together when load spikes or restarts overlap. Both may pass the existence check and run side by side, duplicating scheduled jobs.