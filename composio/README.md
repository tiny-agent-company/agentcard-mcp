# Agentcard toolkit for Composio

Everything needed to add Agentcard to Composio, either as a native catalog toolkit (Composio team) or as in-process custom tools (any Composio workspace, today).

Agentcard issues prepaid virtual cards for AI agents. Users and companies fund a wallet, set spend caps and approval rules, and agents mint one-time virtual cards at checkout. Each card works once, at any merchant that accepts cards.

There is an open customer request for this toolkit on the Composio board: https://request.composio.dev/boards/tool-requests/posts/agent-card

## Auth

OAuth 2.0 client credentials. No user redirect.

- Token URL: `POST https://api.agentcard.sh/api/v1/oauth/token`
- Body: `grant_type=client_credentials`, `client_id`, `client_secret`
- The credential decides sandbox vs production. The base URL is always `https://api.agentcard.sh`.
- Credentials come from the Agentcard dashboard, Credentials page. Sandbox works without a subscription and never moves money.

## Core endpoints (the toolkit surface)

| Tool | Method + path | Notes |
|------|---------------|-------|
| `get_org` | `GET /api/v1/org` | Introspect the connected organization |
| `get_wallet` | `GET /api/v1/wallet` | Balance and wallet state |
| `list_wallet_transfers` | `GET /api/v1/wallet/transfers` | Funding and settlement history |
| `create_card` | `POST /api/v1/cards` | Mint a one-time virtual card (amount cap, cardholder) |
| `list_cards` | `GET /api/v1/cards` | |
| `get_card` | `GET /api/v1/cards/{id}` | Status, remaining balance |
| `get_card_details` | `GET /api/v1/cards/{id}/details` | Full card number and security code. Treat as secret; never log |
| `close_card` | `DELETE /api/v1/cards/{id}` | Release unspent funds |
| `create_cardholder` | `POST /api/v1/cardholders` | |
| `list_cardholders` | `GET /api/v1/cardholders` | |
| `get_cardholder` | `GET /api/v1/cardholders/{id}` | |

Full request and response schemas: https://docs.agentcard.sh (OpenAPI for the connect and KYC flows: https://docs.agentcard.sh/openapi.json).

## Use it in a Composio workspace today

`composio-custom-tools.ts` in this folder registers the core tools in-process with the Composio SDK. Paste, add your Agentcard client credentials, done.

## Contact

We are the vendor and will provide test credentials and support the native toolkit build: felipe@agentcard.sh
