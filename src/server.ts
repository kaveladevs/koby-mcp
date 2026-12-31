/** Local MCP adapter: the same six tools as https://koby.page/mcp, answered through the public REST API. */
import { fromJsonSchema, McpServer } from '@modelcontextprotocol/server';
import { KobyApiError, type Constraints, type Json, type KobyClient } from './client.ts';
import contract from './contract.json' with { type: 'json' };

export const VERSION = '0.1.0';
type Args = Record<string, unknown> & { slug: string; slugs: string[]; criteria?: string[]; query: string; constraints?: Constraints; limit?: number; since?: string; category?: string; task: string; platform?: string; commercial_use?: boolean; local_only?: boolean };

/** Slugs are lower case. The hosted server reads "OCRmyPDF" as "ocrmypdf", so this adapter does too. */
const slug = (v: string) => v.trim().toLowerCase();

const RUN: Record<string, (c: KobyClient, a: Args) => Promise<Json>> = {
  search_tools: (c, a) => c.search(a.query, a.constraints, a.limit),
  get_tool: (c, a) => c.getTool(slug(a.slug)),
  compare_tools: (c, a) => c.compare(a.slugs.map(slug), a.criteria),
  find_free_alternatives: (c, a) => c.search(a.task, { free_only: true, ...(a.platform ? { platforms: [a.platform] as NonNullable<Constraints['platforms']> } : {}), ...(a.commercial_use ? { commercial_use: true } : {}), ...(a.local_only ? { execution: 'local' as const } : {}) }, Math.min(a.limit ?? 5, 10)),
  get_integration_details: (c, a) => c.getIntegration(slug(a.slug)),
  get_recent_changes: (c, a) => c.changes({ ...(a.since ? { since: a.since } : {}), ...(a.category ? { category: a.category } : {}), limit: a.limit ?? 20 }),
};

type Row = { rank: number; tool: { name: string; slug: string; summary: string }; cost: { free_tier: string }; license: { spdx: string | null; commercial_use: string } };
/** Short text for clients that do not read structured content. */
function summarise(name: string, r: Json): string {
  if (Array.isArray(r.results)) {
    if (r.no_qualified_match) return `No tool qualified for "${String(r.query)}". Koby does not suggest weaker matches.`;
    return (r.results as Row[]).map((x) => `${x.rank}. ${x.tool.name} [${x.tool.slug}]: ${x.tool.summary} | cost: ${x.cost.free_tier} | licence: ${x.license.spdx ?? 'unknown'} (commercial use: ${x.license.commercial_use})`).join('\n');
  }
  if (name === 'get_tool') return `${String(r.name)}: ${String(r.summary)}`;
  if (name === 'get_integration_details') return `${String(r.notice)}\n${(r.integrations as { label: string | null; kind: string; install_command: string | null; endpoint_url: string | null }[]).map((i) => `- ${i.label ?? i.kind}: ${i.install_command ?? i.endpoint_url ?? 'see documentation'}`).join('\n')}`;
  if (name === 'get_recent_changes') return (r.data as { detected_at: string; tool: { name: string }; summary: string }[]).map((c) => `${c.detected_at.slice(0, 10)} ${c.tool.name}: ${c.summary}`).join('\n') || 'No changes in this period.';
  return JSON.stringify(r);
}

export function createServer(client: KobyClient): McpServer {
  const server = new McpServer({ name: 'koby', title: 'Koby tool registry', version: VERSION }, { instructions: contract.instructions });
  for (const t of contract.tools) {
    const run = RUN[t.name];
    if (!run) continue;
    server.registerTool(
      t.name,
      { title: t.title, description: t.description, inputSchema: fromJsonSchema<Args>(t.inputSchema as never), outputSchema: fromJsonSchema(t.outputSchema as never), annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
      async (args: Args) => {
        try {
          const structuredContent = await run(client, args);
          return { content: [{ type: 'text' as const, text: summarise(t.name, structuredContent) }], structuredContent };
        } catch (e) {
          const text = e instanceof KobyApiError ? `${e.code}: ${e.message}${e.retryAfterSeconds ? ` Retry in ${e.retryAfterSeconds} seconds.` : ''}` : 'internal_error: the adapter failed.';
          return { content: [{ type: 'text' as const, text }], isError: true };
        }
      },
    );
  }
  return server;
}
