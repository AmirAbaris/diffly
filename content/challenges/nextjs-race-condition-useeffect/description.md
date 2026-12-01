# Next.js React Hook Async State Race Condition

## Description
A Next.js page loads challenge details whenever the user picks a different challenge id. The UI must always show metadata that matches the current selection.

## Threat Model
A user switches challenges faster than network responses return. An older response can replace fresher state and show the wrong challenge content.