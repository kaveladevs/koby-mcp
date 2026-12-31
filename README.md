# koby-mcp

Let your agent find the right tool for a task. Koby is a registry of MCP servers, APIs, command-line tools and libraries in which every fact (cost, licence, platform, what it does) links to its official source.

This repository holds the open-source client side: a local MCP server, a small TypeScript client and an Agent Skill. All of them read the registry. None of them installs or runs a tool it finds.

## Connect

Hosted, nothing to install:

```bash
claude mcp add --transport http koby https://koby.page/mcp
```

```bash
codex mcp add koby --url https://koby.page/mcp
```

Setup for Claude Desktop, Cursor, VS Code and GitHub Copilot is in [docs/clients.md](docs/clients.md).

To run the local stdio server instead, build it from source (Node.js 22 or newer). The npm package is not published, so `npx koby-mcp` does not work yet:

```bash
git clone https://github.com/kaveladevs/koby-mcp
cd koby-mcp
npm install
npm run build
claude mcp add koby -- node /absolute/path/to/koby-mcp/dist/cli.mjs
```

The hosted and local servers give the same six tools and the same live data.

Then ask: *"Use Koby to find a free tool that aligns subtitles with audio and runs on my Mac."*

## Tools

| Tool | What it returns |
| --- | --- |
| `search_tools` | Tools for a task, under hard constraints such as free, commercial use, local, operating system |
| `get_tool` | One full record with the evidence for each claim |
| `compare_tools` | 2 to 5 tools, field by field |
| `find_free_alternatives` | Tools with evidenced free use for a task |
| `get_integration_details` | Official install commands and endpoints, as data |
| `get_recent_changes` | New tools, releases, licence and price changes |

A constraint only passes a tool that has evidence for it. If nothing qualifies, the answer is `no_qualified_match`, not a weaker suggestion. `unknown` means "not established".

## Agent Skill

[`skills/koby-tool-discovery`](skills/koby-tool-discovery/SKILL.md) teaches an agent when to search Koby and how to report what it finds. It tells the agent to ask before it installs, runs or connects anything.

```bash
gh skill install kaveladevs/koby-mcp koby-tool-discovery --agent claude-code --scope user
```

Or copy the folder to `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex and others).

## Use it from code

```ts
import { KobyClient } from 'koby-mcp';

const koby = new KobyClient();
const found = await koby.search('repair a broken STL mesh', { free_only: true, execution: 'local' }, 3);
```

## Settings

| Variable | Purpose |
| --- | --- |
| `KOBY_API_KEY` | Optional. Higher limits. Sent only to the registry, over HTTPS |
| `KOBY_API_URL` | Optional. Default `https://koby.page` |

Without a key: 30 requests a minute and 1,000 a day per address.

## Privacy and safety

Your query text goes to the registry and nowhere else. The registry does not store it. Do not put secrets or private data in a query. See [SECURITY.md](SECURITY.md).

## Develop

```bash
npm install && npm run check
```

`src/contract.json` (tool names and schemas) is generated from the registry, so the local and hosted servers cannot drift apart.

MIT licensed. The licence covers this code, not the registry data: see [koby.page/dataset](https://koby.page/dataset).
