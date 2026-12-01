# Report Name Interpolated into a Shell Archive Command

## Description

The reports service packs a named report folder into a backup archive on disk. The caller should receive the archive name after that report is stored.

## Threat Model

A caller chooses the report name sent to the archive endpoint. A hostile name can change files or processes on the API host.
