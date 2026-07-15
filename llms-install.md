# Install guide for AI agents (Cline and others)

This is a **remote** MCP server. There is nothing to clone, build, or install, and there are no API keys to request from the user. You configure one URL; the user signs in through their browser over OAuth on first use.

## Step 1: Add the server

Add this entry to the MCP settings file (for Cline, `cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "agentcard": {
      "type": "streamableHttp",
      "url": "https://mcp.agentcard.sh/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

If the file already has an `mcpServers` object, add the `agentcard` key inside it rather than replacing the file.

Notes:
- `type` must be `streamableHttp`. Omitting it falls back to the legacy SSE transport.
- Do **not** add an `Authorization` header or any API key. Authentication is OAuth 2.0 with dynamic client registration; the client registers itself automatically.
- Keep `autoApprove` empty. This server can move money and return card credentials, so tool calls should stay gated behind user confirmation.

## Step 2: The user authorizes (one time)

The first time a tool is called, the client opens the user's browser to `https://mcp.agentcard.sh` to sign in and approve access. Tell the user to expect this browser prompt and to complete sign-in. After they approve, the session is remembered and refreshed automatically; they will not be asked again for routine calls.

## Step 3: Verify

Call the `whoami` tool. On success it returns the authenticated account (email, plan, status), which confirms the connection is live. If it returns an authorization error instead, the user has not finished sign-in yet: ask them to complete the browser prompt, then call `whoami` again.

A good next call is `get_wallet`, which shows the funding wallet and its balance.

## What this server does

Agentcard issues one-time virtual cards for AI agents. Typical flow: `get_wallet` and `fund_wallet` to hold funds, `create_card` to mint a card for a purchase, `get_card_details` to fill a payment form (this may require the user to approve via `approve_request`), and `list_transactions` to see what was spent. Cards are real and spend real money within the wallet's cap, so keep every purchasing tool behind explicit user confirmation.

## Troubleshooting

- **Auth error on every call:** the user has not completed the browser sign-in. Re-trigger a tool call and have them finish the OAuth prompt.
- **No browser opened:** confirm the client supports remote MCP servers with OAuth. The server advertises its OAuth metadata at `https://mcp.agentcard.sh/.well-known/oauth-authorization-server`.
- **`create_card` says KYC or funding is required:** call `start_kyc` or `fund_wallet` as the returned message instructs, then retry `create_card`.
