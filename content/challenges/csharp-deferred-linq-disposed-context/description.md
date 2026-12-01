# Returning Deferred IEnumerable After Using-Block Context Disposal

## Description

A billing export service builds a deferred invoice query in a scoped context and returns the sequence to a CSV exporter. The exporter expects every pending row when the caller walks the sequence.

## Threat Model

Operators trigger exports on scheduled billing runs with a customer identifier they supply. Late enumeration can leave the export job without usable rows for downstream finance.