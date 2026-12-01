# Path Traversal via Unsanitized Zip Archive Extraction

## Description

The archive service unpacks uploaded zip bundles by joining each entry name to a fixed destination directory before writing bytes. Extracted files should remain under that directory tree only.

## Threat Model

An uploader embeds entry paths that walk upward in the archive index. Writes can land on sensitive host paths outside the intended folder.