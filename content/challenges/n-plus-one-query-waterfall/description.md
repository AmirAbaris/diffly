# N+1 Query Waterfall in Nested Relationship Serializer

## Description
A team API builds the organization member directory by loading members then each profile and role. The response must list every member without excessive database round trips.

## Threat Model
A caller requests the roster for a large organization. Many sequential lookups can stall the endpoint and saturate database capacity.