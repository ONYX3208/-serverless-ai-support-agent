# Serverless AI Support Agent

An educational, AI-assisted FAQ pipeline inspired by real-world serverless customer-support engineering. This independent demo uses fictional data and does not contain any production business code or credentials.

## Architecture

```mermaid
flowchart TD
    E[Email event] --> F[Forward to human inbox]
    F --> G{Automation enabled and eligible?}
    G -->|No| H[Human review]
    G -->|Yes| K[Approved FAQ lookup]
    K --> Q[Duplicate claim and quota reservation]
    Q --> A[AI topic validation]
    A --> V{Valid structured response?}
    V -->|No| H
    V -->|Yes| S[Recheck automation switch]
    S --> R[Send approved FAQ text]
```

## Run locally

Requires Node.js 22 or later. No external services or credentials are needed.

```sh
npm test
```

## Engineering decisions

- Forward the original email before attempting automation; propagate forwarding failures.
- Treat unknown subjects and paused conversations as human-only.
- Reserve a quota slot before inference and claim event IDs before replying.
- Require a complete, structured AI response; reject truncated output and topic mismatches.
- Send only approved FAQ text, never arbitrary model-generated customer responses.
- Recheck the kill switch before replying.

The core uses injected asynchronous ports so that the policy logic can be tested independently of cloud infrastructure. The SQL file illustrates a D1-compatible SQLite schema with fictional FAQ records and automation disabled by default.

## Project status and limitations

This is a runnable **local prototype**, not a deployed Cloudflare Worker. The email, AI, database, quota and idempotency adapters are mocked in the regression tests; production adapters, atomic database operations, authenticated sender checks, robust email parsing, and operational monitoring remain future work. Duplicate forwarding and in-flight takeover races are not eliminated by this demonstration. Only explicit `FAQ: shipping`, `FAQ: returns`, and `FAQ: hours` subjects are supported.

No real customer data, business policies, supplier agreements, or credentials are included. Do not route live customer mail to this demo.

## Skills demonstrated

JavaScript ES modules, dependency injection, asynchronous event handling, defensive AI response parsing, SQLite schema design, human escalation, regression testing, and fail-closed automation.

## License

MIT.
