# Unbounded Agent Tool Recursion & Cost Exhaustion

## Description

The research agent loops through plan, tool call, and model reply until the model stops requesting tools. A finished task should return one final answer within bounded time and token spend.

## Threat Model

Remote users submit open-ended research questions through the agent API. A looping plan can burn API quota and block worker threads while the run never completes.