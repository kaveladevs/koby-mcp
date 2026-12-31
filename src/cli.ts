#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { KobyClient } from './client.ts';
import { createServer, VERSION } from './server.ts';

const arg = process.argv[2];
if (arg === '--version' || arg === '-v') console.log(VERSION);
else if (arg === '--help' || arg === '-h') {
  console.log(`koby-mcp ${VERSION}

Local MCP server (stdio) for the Koby tool registry. Start it from an MCP client.

Environment:
  KOBY_API_KEY   optional key for higher limits
  KOBY_API_URL   registry address, default https://koby.page

It only reads the registry. It never installs or runs a tool it finds.`);
} else {
  // An unexpanded "${KOBY_API_KEY}" from a client configuration means: no key.
  const key = process.env.KOBY_API_KEY?.trim();
  try {
    const client = new KobyClient({ baseUrl: process.env.KOBY_API_URL || undefined, apiKey: key && !key.startsWith('${') ? key : undefined });
    serveStdio(() => createServer(client));
  } catch (e) {
    // stdout belongs to the protocol.
    console.error(`koby-mcp: ${(e as Error).message}`);
    process.exit(1);
  }
}
