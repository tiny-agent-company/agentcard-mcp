/**
 * Agentcard custom tools for Composio (in-process).
 *
 * Registers Agentcard's public v2 API as Composio custom tools: credential
 * introspection, user connect flow, and KYC. Per-user card operations ride
 * the connected user's own Agentcard (remote MCP server), not the org API.
 *
 * Auth: OAuth 2.0 client credentials from the Agentcard dashboard
 * (Settings -> Developers -> Credentials). Sandbox never moves money.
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
  const res = await fetch(`${BASE}/api/v2/oauth/token`, {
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
    slug: 'AGENTCARD_INTROSPECT',
    name: 'Introspect credential',
    description: 'Confirm the connection works. Returns the organization id, mode (sandbox or production), and test_mode.',
    inputParams: z.object({}),
    execute: async () => agentcard('GET', '/api/v2'),
  },
  {
    slug: 'AGENTCARD_CONNECT_START',
    name: 'Start user connection',
    description: 'Send a one-time sign-in code to a user by email or phone. Returns a connect_id used to verify the code.',
    inputParams: z.object({
      email: z.string().email().optional().describe('One of email or phone is required'),
      phone: z.string().optional().describe('E.164, e.g. +15555550123'),
      external_user_id: z.string().optional().describe('Your own id for this user'),
    }),
    execute: async (input: { email?: string; phone?: string; external_user_id?: string }) =>
      agentcard('POST', '/api/v2/connect/start', input),
  },
  {
    slug: 'AGENTCARD_CONNECT_VERIFY',
    name: 'Verify connection code',
    description: 'Verify the code the user received. Returns the connected user and tokens for the connection.',
    inputParams: z.object({
      connect_id: z.string(),
      code: z.string(),
    }),
    execute: async (input: { connect_id: string; code: string }) => agentcard('POST', '/api/v2/connect/verify', input),
  },
  {
    slug: 'AGENTCARD_CONNECT_CONSENT',
    name: 'Record consent',
    description: 'Record the user acceptance of terms for the connection.',
    inputParams: z.object({
      user_id: z.string(),
      terms_version: z.string().optional(),
    }),
    execute: async (input: { user_id: string; terms_version?: string }) =>
      agentcard('POST', '/api/v2/connect/consent', input),
  },
  {
    slug: 'AGENTCARD_CONNECT_REFRESH',
    name: 'Refresh connection',
    description: 'Refresh a user connection with its refresh_token.',
    inputParams: z.object({ refresh_token: z.string() }),
    execute: async (input: { refresh_token: string }) => agentcard('POST', '/api/v2/connect/refresh', input),
  },
  {
    slug: 'AGENTCARD_KYC_SUBMIT_INFORMATION',
    name: 'Submit KYC information',
    description: 'Submit identity fields for a connected user. Treat all fields as sensitive; never log them.',
    inputParams: z.object({
      user_id: z.string(),
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      date_of_birth: z.string().optional().describe('e.g. "1990-01-15"'),
      national_id_number: z.string().optional(),
      phone_number: z.string().optional(),
      address_line1: z.string().optional(),
      address_line2: z.string().optional(),
      address_city: z.string().optional(),
      address_region: z.string().optional(),
      address_postal_code: z.string().optional(),
      address_country: z.string().optional(),
    }),
    execute: async (input: Record<string, string | undefined>) => agentcard('POST', '/api/v2/kyc/information', input),
  },
  {
    slug: 'AGENTCARD_KYC_STATUS',
    name: 'Get KYC status',
    description: 'Get the verification status for a connected user.',
    inputParams: z.object({ user_id: z.string() }),
    execute: async ({ user_id }: { user_id: string }) =>
      agentcard('GET', `/api/v2/kyc?user_id=${encodeURIComponent(user_id)}`),
  },
];
