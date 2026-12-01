# Off-by-One Boundary Record Skip in Pagination Cursor

## Description

The activity feed API applies cursor-based keyset pagination when listing stream records after a decoded cursor. Callers should receive a full page of consecutive items plus a next cursor for the following page.

## Threat Model

A client supplies the after cursor on each paginated feed request. One activity record can vanish from the feed on every page turn without error or gap marker.