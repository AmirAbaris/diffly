# Per-Request HttpClient Instantiation Causing Socket Exhaustion

## Description

An FX pricing fetcher opens the market data client inside each checkout call and parses the spot quote from the response body. Checkout flows expect a reliable rate answer for every valid currency pair request.

## Threat Model

Storefront traffic spikes drive many concurrent checkout attempts with user-chosen currency codes. Sustained churn can stall new outbound connections and break unrelated dependency calls.