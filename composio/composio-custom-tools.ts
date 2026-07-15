/**
 * Agentcard custom tools for Composio (in-process).
 *
 * Registers Agentcard's core actions as Composio custom tools so any agent
 * in your workspace can mint and manage one-time virtual cards.
 *
 * Auth: OAuth 2.0 client credentials from your Agentcard dashboard
 * (Credentials page). Sandbox credentials never move real money.
 *
 * Usage:
 *   export AGENTCARD_CLIENT_ID=...
 *   export AGENTCARD_CLIENT_SECRET=...
 */
import { z } from 'zod';

const BASE = 'https://api.agentcard.sh';

let cachedToken: { value: string; expiresAt: number } | null = null;

async function agentcardToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 30_000) return cachedToken.value;
  const res = await fetch(`${BASE}/api/v1/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.AGENTCARD_CLIENT_ID,
      client_secret: process.env.AGENTCARD_CLIENT_SECRET,
    }),
  });
  if (!res.ok) throw new Error(`Agentcard token request failed: ${res.status}`);
  const body = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000 };
  return cachedToken.value;
}

async function agentcard(method: string, path: string, body?: unknown) {
  const token = await agentcardToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Agentcard ${method} ${path} failed (${res.status}): ${JSON.stringify(json)}`);
  return json;
}

/**
 * Register the tools with your Composio instance. Adjust to the SDK version
 * you use; tool shape follows Composio's custom-tool interface (slug, name,
 * description, input schema, execute).
 */
export const agentcardTools = [
  {
    slug: 'AGENTCARD_GET_ORG',
    name: 'Get Agentcard organization',
    description: 'Introspect the connected Agentcard organization (name, mode, plan).',
    inputParams: z.object({}),
    execute: async () => agentcard('GET', '/api/v1/org'),
  },
  {
    slug: 'AGENTCARD_GET_WALLET',
    name: 'Get wallet',
    description: 'Get the organization wallet balance and state.',
    inputParams: z.object({}),
    execute: async () => agentcard('GET', '/api/v1/wallet'),
  },
  {
    slug: 'AGENTCARD_CREATE_CARD',
    name: 'Create one-time virtual card',
    description:
      'Mint a one-time virtual card with a hard spending cap. The card works once, at any merchant that accepts cards. Moves real money in production; use sandbox credentials to test.',
    inputParams: z.object({
      amountCents: z
        .number()
        .int()
        .min(100)
        .describe('Spending cap in cents (2500 = $25.00). Minimum 100.'),
      cardholderId: z.string().optional().describe('Cardholder the card belongs to'),
    }),
    execute: async (input: { amountCents: number; cardholderId?: string }) =>
      agentcard('POST', '/api/v1/cards', input),
  },
  {
    slug: 'AGENTCARD_LIST_CARDS',
    name: 'List cards',
    description: 'List cards for the organization.',
    inputParams: z.object({}),
    execute: async () => agentcard('GET', '/api/v1/cards'),
  },
  {
    slug: 'AGENTCARD_GET_CARD',
    name: 'Get card',
    description: 'Get a card status and remaining balance by id.',
    inputParams: z.object({ card_id: z.string() }),
    execute: async ({ card_id }: { card_id: string }) => agentcard('GET', `/api/v1/cards/${card_id}`),
  },
  {
    slug: 'AGENTCARD_GET_CARD_DETAILS',
    name: 'Get card number and security code',
    description:
      'Reveal the full card number, expiry, and security code for checkout autofill. Treat the response as a secret: use it to fill a payment form, never log or store it.',
    inputParams: z.object({ card_id: z.string() }),
    execute: async ({ card_id }: { card_id: string }) => agentcard('GET', `/api/v1/cards/${card_id}/details`),
  },
  {
    slug: 'AGENTCARD_CLOSE_CARD',
    name: 'Close card',
    description: 'Close a card and release unspent funds back to the wallet.',
    inputParams: z.object({ card_id: z.string() }),
    execute: async ({ card_id }: { card_id: string }) => agentcard('DELETE', `/api/v1/cards/${card_id}`),
  },
  {
    slug: 'AGENTCARD_CREATE_CARDHOLDER',
    name: 'Create cardholder',
    description: 'Create a cardholder to issue cards for.',
    inputParams: z.object({
      firstName: z.string(),
      lastName: z.string(),
      dateOfBirth: z.string().describe('e.g. "1990-01-15"'),
      email: z.string().email().optional().describe('Required if phoneNumber is not given'),
      phoneNumber: z.string().optional().describe('Required if email is not given'),
    }),
    execute: async (input: {
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      email?: string;
      phoneNumber?: string;
    }) => agentcard('POST', '/api/v1/cardholders', input),
  },
  {
    slug: 'AGENTCARD_LIST_CARDHOLDERS',
    name: 'List cardholders',
    description: 'List cardholders for the organization.',
    inputParams: z.object({}),
    execute: async () => agentcard('GET', '/api/v1/cardholders'),
  },
];
