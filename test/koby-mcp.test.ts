import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { Ajv } from 'ajv';
import addFormats from 'ajv-formats';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { after, before, test } from 'node:test';
import { KobyApiError, KobyClient } from '../src/client.ts';
import contract from '../src/contract.json' with { type: 'json' };

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
type Seen = { method: string; url: string; auth: string | undefined; body: unknown };
const seen: Seen[] = [];
let http: Server;
let base = '';
let reply: (s: Seen) => { status?: number; headers?: Record<string, string>; body: unknown };

before(async () => {
  http = createServer((req, res) => {
    let raw = '';
    req.on('data', (c: Buffer) => (raw += c.toString()));
    req.on('end', () => {
      const s = { method: req.method!, url: req.url!, auth: req.headers.authorization, body: raw ? (JSON.parse(raw) as unknown) : undefined };
      seen.push(s);
      const r = reply(s);
      res.writeHead(r.status ?? 200, { 'content-type': 'application/json', ...r.headers }).end(JSON.stringify(r.body));
    });
  });
  await new Promise<void>((r) => http.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(http.address() as { port: number }).port}`;
});
after(() => http.close());

const CHANGES = { schema_version: '1.0.0', since: '2026-12-01T00:00:00.000Z', data: [], page: { next_cursor: null, limit: 5 } };

test('server.json passes the official schema, is remote-only and matches package.json', () => {
  const ajv = new Ajv({ strict: false, allErrors: true });
  (addFormats as unknown as (a: Ajv) => void)(ajv);
  const server = JSON.parse(read('../server.json')) as {
    name: string;
    version: string;
    description: string;
    packages?: unknown[];
    remotes?: { type: string; url: string }[];
  };
  const pkg = JSON.parse(read('../package.json')) as { name: string; version: string; mcpName: string };
  const ok = ajv.compile(JSON.parse(read('./server.schema.json')) as object)(server as unknown);
  assert.ok(ok, JSON.stringify(ajv.errors));
  assert.equal(server.name, 'page.koby/koby');
  assert.equal(server.name, pkg.mcpName);
  assert.equal(server.version, pkg.version);
  assert.equal(server.packages?.length ?? 0, 0);
  const [remote] = server.remotes ?? [];
  assert.equal(remote?.type, 'streamable-http');
  assert.equal(remote?.url, 'https://koby.page/mcp');
  assert.ok(server.description.length <= 100);
});

test('the skill keeps its format and its safety rules', () => {
  const md = read('../skills/koby-tool-discovery/SKILL.md');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(md)![1]!;
  assert.match(front, /^name: koby-tool-discovery$/m);
  const description = /^description: (.*)$/m.exec(front)![1]!;
  assert.ok(description.length <= 1024 && !/[<>]|: | #/.test(description));
  assert.match(md, /Never install, run, connect or sign up/);
  assert.ok(!/allowed-tools/.test(front));
  for (const [, link] of md.matchAll(/\]\((references\/[^)]+)\)/g)) assert.ok(existsSync(new URL(`../skills/koby-tool-discovery/${link}`, import.meta.url)), link);
});

test('client refuses to send anything over plain http to a remote host', () => assert.throws(() => new KobyClient({ baseUrl: 'http://example.com', apiKey: 'k' })));

test('client maps API problems to typed errors', async () => {
  reply = () => ({ status: 429, headers: { 'retry-after': '7' }, body: { code: 'rate_limited', detail: 'Limit reached' } });
  await assert.rejects(new KobyClient({ baseUrl: base }).getTool('x'), (e: KobyApiError) => e.code === 'rate_limited' && e.retryAfterSeconds === 7 && e.status === 429);
});

test('the built stdio server lists the contract and forwards calls', async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: [new URL('../dist/cli.mjs', import.meta.url).pathname.replaceAll('%20', ' ')], env: { PATH: process.env.PATH ?? '', KOBY_API_URL: base, KOBY_API_KEY: 'koby_test' } });
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), contract.tools.map((t) => t.name).sort());
    assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true && t.outputSchema));

    reply = () => ({ body: CHANGES });
    const ok = await client.callTool({ name: 'get_recent_changes', arguments: { limit: 5 } });
    assert.deepEqual(ok.structuredContent, CHANGES);
    assert.equal(seen.at(-1)!.url, '/api/v1/changes?limit=5');
    assert.equal(seen.at(-1)!.auth, 'Bearer koby_test');

    reply = () => ({ status: 404, body: { code: 'tool_not_found', detail: 'No published tool has this slug' } });
    const missing = await client.callTool({ name: 'get_tool', arguments: { slug: 'nope' } });
    assert.equal(missing.isError, true);
    assert.match(JSON.stringify(missing.content), /tool_not_found/);

    // Same as the hosted server: mixed case is accepted and sent as lower case.
    reply = () => ({ body: {} });
    await client.callTool({ name: 'get_tool', arguments: { slug: 'DuckDB' } });
    assert.equal(seen.at(-1)!.url, '/api/v1/tools/duckdb');
    reply = () => ({ body: { rows: [] } });
    await client.callTool({ name: 'compare_tools', arguments: { slugs: ['DuckDB', 'SQLite'] } });
    assert.deepEqual((seen.at(-1)!.body as { slugs: string[] }).slugs, ['duckdb', 'sqlite']);

    const bad = await client.callTool({ name: 'compare_tools', arguments: { slugs: ['only-one'] } });
    assert.equal(bad.isError, true);

    reply = () => ({ status: 503, body: { code: 'internal_error', detail: 'down' } });
    await client.callTool({ name: 'find_free_alternatives', arguments: { task: 'edit images', platform: 'macos', local_only: true } });
    assert.deepEqual(seen.at(-1)!.body, { query: 'edit images', constraints: { free_only: true, platforms: ['macos'], execution: 'local' }, limit: 5 });
  } finally {
    await client.close();
  }
});
