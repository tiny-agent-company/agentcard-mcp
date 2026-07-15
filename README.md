<p align="center">
  <img src="assets/logo-400.png" alt="Agentcard" width="112" height="112" />
</p>

<h1 align="center">Agentcard MCP Server</h1>

<p align="center">
  <strong>Virtual cards for AI agents.</strong><br />
  Give your agent a card it can spend safely. One-time virtual cards with spend caps and human approvals.
</p>

<p align="center">
  <a href="https://docs.agentcard.sh"><img src="https://img.shields.io/badge/docs-agentcard.sh-111111" alt="Docs" /></a>
  <img src="https://img.shields.io/badge/transport-remote%20(streamable%20HTTP)-2563eb" alt="Remote MCP server" />
  <img src="https://img.shields.io/badge/auth-OAuth%202.0%20(auto)-16a34a" alt="OAuth 2.0" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-black" alt="MIT License" /></a>
</p>

---

Agentcard gives AI agents a safe way to pay for things. Users and companies fund a wallet, set spend caps and approval rules, and agents mint one-time virtual cards at checkout. Each card works once, at any merchant that accepts cards, so a leaked number is worthless and spend never exceeds the cap. Agents connect through a remote MCP server (OAuth 2.0 with dynamic client registration), a REST API with OAuth client credentials, or the `agent-cards` CLI. Built for agent developers: checkout detection, card autofill, transaction feeds, and human-in-the-loop approvals are all first-class tools.

## Server

| | |
|--|--|
| **URL** | `https://mcp.agentcard.sh/mcp` |
| **Transport** | Remote, streamable HTTP |
| **Auth** | OAuth 2.0, automatic. Dynamic client registration + PKCE (S256). No API keys to paste. |

On first connect, your MCP client registers itself and opens a browser for you to sign in. There are no keys to copy. The same URL serves both test and live accounts; which one you get is decided at sign-in, never by the address.

## Install

Pick your client. Every config points at the same URL and uses the same automatic OAuth flow.

### Claude Code

```bash
claude mcp add --transport http agentcard https://mcp.agentcard.sh/mcp
```

The first time your agent calls a tool, Claude Code opens a browser to authorize. You can also run `npx agent-cards@latest setup-mcp`, which signs you in and wires the server up for you.

### Claude (desktop and web)

Open **Settings → Connectors → Add custom connector**, then paste:

```
https://mcp.agentcard.sh/mcp
```

Claude walks you through sign-in on first use.

### Cursor

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per project):

```json
{
  "mcpServers": {
    "agentcard": {
      "url": "https://mcp.agentcard.sh/mcp"
    }
  }
}
```

### VS Code

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "agentcard": {
      "type": "http",
      "url": "https://mcp.agentcard.sh/mcp"
    }
  }
}
```

### Cline

Add to your `cline_mcp_settings.json` (see also [`llms-install.md`](llms-install.md), which Cline can follow on its own):

```json
{
  "mcpServers": {
    "agentcard": {
      "type": "streamableHttp",
      "url": "https://mcp.agentcard.sh/mcp"
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "agentcard": {
      "serverUrl": "https://mcp.agentcard.sh/mcp"
    }
  }
}
```

### Any other MCP client

Point it at the remote server. Any client that supports remote MCP servers with OAuth will work:

```json
{
  "mcpServers": {
    "agentcard": {
      "url": "https://mcp.agentcard.sh/mcp"
    }
  }
}
```

## Tools

A selection of what the server exposes. Descriptions are shortened; the live server carries the full set.

| Tool | What it does |
|------|--------------|
| `create_card` | Mint a virtual card, funded from the wallet. |
| `get_card_details` | Return card number, CVC, and expiry to fill a payment form. May require human approval. |
| `fill_card` | Fill an existing card into the current checkout form via the Agentcard Pay browser extension. |
| `close_card` | Permanently close a card. Irreversible, and safe to call twice. |
| `fund_wallet` | Add funds to the wallet with Apple Pay or Google Pay. |
| `check_balance` | Check a card's live available balance without exposing its credentials. |
| `get_wallet` | Show the funding wallet and its balance. |
| `list_transactions` | List a card's transactions: amount, merchant, status, timestamps. |
| `detect_checkout` | Detect whether the current browser tab is a checkout page. |
| `pay_checkout` | Create or reuse a card and auto-fill the checkout form. |
| `buy` | Shop and check out in natural language across linked merchants. |
| `approve_request` | Resolve a pending human-approval request (approve or deny). |
| `start_kyc` | Run conversational identity verification when a card requires it. |
| `whoami` | Show the authenticated account: email, plan, and status. |

Once connected, ask your agent to call `whoami` to confirm the connection, then `get_wallet` to see the funding wallet.

## How a purchase works

1. The agent connects and authorizes over OAuth (once).
2. It funds a wallet, or a company pre-funds one, with a spend cap.
3. At checkout the agent mints a fresh virtual card for that purchase.
4. The card authorizes once, within the cap, then closes.

A stolen card number is worthless, and no single purchase can exceed the limit you set.

## Links

- Product: https://agentcard.sh
- Docs: https://docs.agentcard.sh
- Privacy: https://www.agentcard.sh/privacy
- Terms: https://www.agentcard.sh/terms
- Support: felipe@agentcard.sh

## License

MIT. See [LICENSE](LICENSE).
