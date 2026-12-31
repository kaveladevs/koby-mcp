# Client setup

Formats were checked against each client's documentation on 30 December 2026. "Tested" says what was run, and against what. The hosted address is not live yet, so nothing here has been tested against `https://koby.page`.

| Client | Hosted (`https://koby.page/mcp`) | Local (`npx -y koby-mcp`) | Tested |
| --- | --- | --- | --- |
| Claude Code | yes | yes | See [testing.md](testing.md) |
| Codex | yes | yes | See [testing.md](testing.md) |
| Claude Desktop | yes, through Connectors | yes | documentation only |
| Cursor | yes | yes | documentation only |
| VS Code | yes | yes | documentation only |
| GitHub Copilot | yes | yes | documentation only |

No sign-in is needed. For higher limits send `Authorization: Bearer <key>`.

## Claude Code

```bash
claude mcp add --transport http koby https://koby.page/mcp
```

```bash
claude mcp add koby -- npx -y koby-mcp
```

With a key: add `--header "Authorization: Bearer <key>"` to the first, or `--env KOBY_API_KEY=<key>` after the name in the second.

- Without `--transport http` the address is treated as a local command.
- To share the server with a project, commit [`examples/mcp.json`](../examples/mcp.json) as `.mcp.json`. An entry with `url` but no `"type": "http"` is skipped.

## Codex

```bash
codex mcp add koby --url https://koby.page/mcp
```

```bash
codex mcp add koby -- npx -y koby-mcp
```

Or edit `~/.codex/config.toml`: [`examples/codex.toml`](../examples/codex.toml). The CLI, the IDE extension and the desktop app share this file.

- With a key: `--bearer-token-env-var KOBY_API_KEY`.
- The first `npx` start downloads the package and can take longer than the default 10 seconds. The example raises `startup_timeout_sec` to 30.

## Claude Desktop

Hosted: **Settings, Connectors, Add, Add custom connector**, enter `https://koby.page/mcp`, choose **No sign-in**.

- The Free plan allows one custom connector. On Team and Enterprise an owner adds it for the organisation.
- Claude connects from Anthropic's cloud, so a server on your own machine cannot be reached this way.

Local: **Settings, Developer, Edit Config**, add [`examples/claude-desktop.json`](../examples/claude-desktop.json), then quit and reopen the app.

## Cursor

Save [`examples/cursor.json`](../examples/cursor.json) as `.cursor/mcp.json` in a project or `~/.cursor/mcp.json` for all projects, then restart Cursor. With a key, add `"headers": { "Authorization": "Bearer ${env:KOBY_API_KEY}" }`.

Hosted cloud agents do not read `~/.cursor/mcp.json`.

## VS Code

For Copilot sessions, save [`examples/mcp.json`](../examples/mcp.json) as `.mcp.json` in the workspace root, or add the entry to `~/.copilot/mcp-config.json`.

The older `.vscode/mcp.json` format uses the key `servers`: [`examples/vscode-legacy.json`](../examples/vscode-legacy.json). VS Code removes it in February 2027.

## GitHub Copilot

- **In VS Code**: as above.
- **Copilot CLI**: `copilot mcp add --transport http koby https://koby.page/mcp`
- **Cloud agent and code review**: repository **Settings, Copilot, MCP servers**, paste [`examples/copilot-cloud-agent.json`](../examples/copilot-cloud-agent.json). `type` and `tools` are required. For a key, create the secret `COPILOT_MCP_KOBY_AUTH` with the value `Bearer <key>` and add `"headers": { "Authorization": "$COPILOT_MCP_KOBY_AUTH" }`.
- On Business and Enterprise plans an administrator must first allow MCP servers. The policy is off by default.

## Known limits

- Clients differ in whether the model sees the structured result or the short text. Codex and Claude Code pass the structured result. For the others this is not documented.
- Claude Code cuts a tool result at 25,000 tokens by default. Ask for fewer results if you hit it.
