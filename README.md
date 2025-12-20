DEX Order Execution Engine

## Overview

This project implements an asynchronous DEX order execution engine focused on market orders. The system demonstrates queue based execution, parallel DEX routing, persistent order state, and real time client notifications. DEX integrations are mocked to keep the focus on system design and execution flow rather than on chain behavior.

## Architecture

The system follows an event driven asynchronous architecture. Orders are accepted through a REST API and executed using a queue and worker model. Redis stores the authoritative order state during execution. WebSocket connections are used to push live state updates to clients. Finalized orders are persisted to Postgres for historical tracking.

For this demo, the API and worker run within the same Node process. In a production environment, the API and workers can run on separate machines or containers, allowing independent scaling of request handling and execution capacity.

![High Level Execution Flow](docs/architecture.png)


## Asynchronous Execution Model

Order execution is decoupled from request handling using a queue. This prevents long running execution logic from blocking API responses and enables controlled throughput and retries. Workers consume jobs asynchronously and update order state directly in Redis, which acts as the single source of truth throughout execution.

## Order Lifecycle

Each order moves through a well defined set of states starting from creation and ending in a terminal state. Intermediate states capture routing and execution progress. Terminal states indicate either successful execution or failure and are used to trigger persistence to Postgres and WebSocket completion.

## Order Type Choice

Market orders were chosen to focus on execution flow, routing decisions, and failure handling without introducing order book or price matching complexity. This keeps the system centered on execution reliability and asynchronous design.

The same execution engine can be extended to support limit and stop orders by adding order eligibility and triggering logic before execution. The queue, worker, routing, and notification pipeline remain unchanged.

## DEX Routing

During execution, price quotes are fetched in parallel from multiple DEX routers and the best available quote is selected. Slippage checks are applied before execution to prevent unfavorable price movement. Routing or execution failures are immediately reflected in order state and client notifications.

## Live Order Notifications

Clients subscribe to order updates using WebSockets with an order identifier. The server emits state changes and execution metadata in real time. WebSocket connections are closed automatically once the order reaches a terminal state.

## Order History Persistence

Only terminal orders are persisted to Postgres. Persistence is handled through a repository layer to separate execution logic from database concerns. This avoids unnecessary writes during execution while maintaining a clean audit trail.

## Setup and Local Run

To run the project locally, Node.js, Redis, and Postgres are required.

Clone the repository and install dependencies using npm. Configure environment variables for Redis and Postgres connections. Start Redis and Postgres locally or using containers. Run the API and worker processes using the provided start scripts. For this demo setup, both can run on a single machine.

Once running, orders can be submitted through the REST API and execution updates can be observed through WebSocket connections.

## Deployment

The project is deployed on cloud run and exposes both REST and WebSocket endpoints.

[Public URL](https://dex-app-743866159213.asia-south1.run.app/)