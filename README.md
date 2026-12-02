<p align="center">
  <img src="assets/logo-400.png" alt="Agentcard" width="112" height="112" />
</p>

<h1 align="center">Agentcard MCP Server</h1>

<p align="center">
  <strong>Let agents buy anything online.</strong><br />
  One MCP server to search, buy and track orders across millions of online stores, paid with the user's own card.
</p>

<p align="center">
  <a href="https://docs.agentcard.com/?utm_source=github&utm_medium=readme&utm_campaign=agentcard-mcp"><img src="https://img.shields.io/badge/docs-agentcard.com-111111" alt="Docs" /></a>
  <img src="https://img.shields.io/badge/transport-remote%20(streamable%20HTTP)-2563eb" alt="Remote MCP server" />
  <img src="https://img.shields.io/badge/auth-OAuth%202.0%20(auto)-16a34a" alt="OAuth 2.0" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-black" alt="MIT License" /></a>
</p>

---

[Agentcard](https://agentcard.com/?utm_source=github&utm_medium=readme&utm_campaign=agentcard-mcp) lets an AI agent buy things for the person it works for. The agent asks for a product in plain words with the `buy` tool, and Agentcard finds it, builds the cart at the store and shows the total. The person approves each purchase with a passkey, Face ID or their voice, or sets a rule ahead of time for the purchases that need no tap. They save their own card once in the Agentcard Vault, and the agent never sees the number. Agents that need a card number of their own can issue one-time or multi-use virtual cards with spend limits.

Agents connect through this remote MCP server, with OAuth sign-in and no keys to paste.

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

The first time your agent calls a tool, Claude Code opens a browser to authorize. 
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

A selection of what the server exposes. The live server lists every tool and its full description.

| Tool | What it does |
|------|--------------|
| `buy` | Search, compare and buy across millions of online stores in plain words, and track the order. |
| `buy_list_merchants` | List the stores and services the agent can buy from. |
| `buy_connect` | Link the user's account at a merchant that needs one, such as DoorDash. |
| `create_card` | Save the user's own card in the Vault, or issue a virtual card. |
| `list_cards` | List the user's saved and issued cards. |
| `get_card_details` | Return an issued card's number, CVC and expiry to fill a payment form. |
| `pause_card` / `resume_card` / `close_card` | Stop, restart or close a card. |
| `save_preset` / `set_card_preset` | Set spending rules on a card. |
| `approve_request` | Approve or deny a pending purchase. |
| `list_transactions` | List a card's transactions. |
| `get_balance` / `add_funds` | Read and top up the cash balance behind issued cards. |
| `whoami` | Show the signed-in account. |

Once connected, ask your agent to call `whoami` to check the connection, then ask it to buy something.

## How a purchase works

1. The agent connects and signs in with OAuth, once.
2. The user saves their card in the Vault, once.
3. The agent asks `buy` for a product, and Agentcard returns the store's cart and total.
4. The user approves the total with a passkey, Face ID or voice, and Agentcard places the order.

The agent never handles the card number, and nothing is charged before the user approves.

## Links

- Product: https://agentcard.com/?utm_source=github&utm_medium=readme&utm_campaign=agentcard-mcp
- Docs: https://docs.agentcard.com/?utm_source=github&utm_medium=readme&utm_campaign=agentcard-mcp
- Agent skill: https://github.com/tiny-agent-company/agent-card-skill
- Privacy: https://agentcard.com/privacy
- Terms: https://agentcard.com/terms
- Support: support@agentcard.com

## License

MIT. See [LICENSE](LICENSE).
