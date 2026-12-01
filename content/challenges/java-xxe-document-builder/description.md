# XML External Entity (XXE) Injection in DocumentBuilderFactory

## Description

An ingestion service parses partner invoice XML after checking blank and size limits. Parsing must yield invoice number, vendor code, and total amount only.

## Threat Model

A partner controls the raw XML uploaded to the ingest endpoint. The parser can reach host files or internal network targets beyond those three fields.