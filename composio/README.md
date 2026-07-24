# Agentcard toolkit for Composio

Everything needed to add Agentcard to Composio, either as a native catalog toolkit (Composio team) or as in-process custom tools (any Composio workspace, today).

Agentcard issues prepaid virtual cards for AI agents. Users and companies fund a wallet, set spend caps and approval rules, and agents mint one-time virtual cards at checkout. Each card works once, at any merchant that accepts cards.

There is an open customer request for this toolkit on the Composio board: https://request.composio.dev/boards/tool-requests/posts/agent-card

## Auth

OAuth 2.0 client credentials. No user redirect.

- Token URL: `POST https://api.agentcard.sh/api/v1/oauth/token` (JSON or form-encoded)
- Body: `grant_type=client_credentials`, `client_id`, `client_secret`
- Credentials come from the Agentcard dashboard: **Settings -> Developers -> Credentials**. The credential decides sandbox vs production; the base URL is always `https://api.agentcard.sh`. Sandbox never moves money.

## The public API surface (v2)

The org-scoped public API is `/api/v2` (the token endpoint above is the one documented v1 path). Everything else under `/api/v1` is internal and returns `endpoint_retired`.

| Tool | Method + path | Notes |
|------|---------------|-------|
| `introspect` | `GET /api/v2` | Returns `organization_id`, `mode`, `test_mode` |
| `connect_start` | `POST /api/v2/connect/start` | Send a sign-in code to a user (`email` or `phone`, optional `external_user_id`) |
| `connect_verify` | `POST /api/v2/connect/verify` | `connect_id` + `code` |
| `connect_consent` | `POST /api/v2/connect/consent` | `user_id`, optional `terms_version` |
| `connect_refresh` | `POST /api/v2/connect/refresh` | `refresh_token` |
| `kyc_upload_front` | `POST /api/v2/kyc/documents/front` | ID image upload |
| `kyc_upload_back` | `POST /api/v2/kyc/documents/back` | ID image upload |
| `kyc_submit_information` | `POST /api/v2/kyc/information` | `user_id` + identity fields |
| `kyc_status` | `GET /api/v2/kyc?user_id=...` | Verification status |

Full request and response schemas: https://docs.agentcard.sh/openapi.json (live spec) and https://docs.agentcard.sh.

How the pieces fit: the org API connects and verifies **users**; once a user is connected, their agent operates cards through the user-scoped surface (the remote MCP server at `https://mcp.agentcard.sh/mcp`, OAuth built in). So a Composio toolkit covers onboarding, consent, KYC, and credential introspection, and the per-user card actions ride the user's own Agentcard connection.

## Use it in a Composio workspace today

`composio-custom-tools.ts` in this folder registers the v2 tools in-process with the Composio SDK. Paste, add your Agentcard client credentials, done.

## Contact

We are the vendor and will provide sandbox test credentials and support the native toolkit build: felipe@agentcard.sh
