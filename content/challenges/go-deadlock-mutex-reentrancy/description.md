# Deadlock via Mutex Lock Reentrancy

## Description

A Go LRU cache locks its map on Set and calls evictOldest from inside that critical section when capacity is exceeded. Concurrent callers rely on Set to accept new entries without stalling the cache.

## Threat Model

Application threads hammer Set under load when popular keys churn through the cache. A nested lock attempt on the same mutex can freeze every subsequent read or write on the cache.