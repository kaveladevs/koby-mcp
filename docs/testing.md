# What was tested

31 December 2026, macOS, Node.js 24.19.0. The hosted server at `https://koby.page/mcp` is live. The npm package is not published, so `npx koby-mcp` has not been run. Local runs were made from source or from the tarball that `npm pack` builds.

| Check | Result |
| --- | --- |
| Registry acceptance script against `https://koby.page`: database, REST, hosted MCP and this adapter return the same records | 14 of 14 passed |
| Tarball installed in an empty folder and started through its `koby-mcp` command: `tools/list`, `search_tools`, `get_tool`, a query with no match | Passed against the live registry |
| `KobyClient` imported from the installed tarball | Passed against the live registry |
| Claude Code 2.1.358, one agent turn over HTTP at `https://koby.page/mcp` | Worked. The agent said what is unknown and installed nothing |
| Claude Code 2.1.358, one agent turn through the installed tarball over stdio | Worked. The agent said what is unknown and installed nothing |
| Claude Code: `claude mcp add` and `claude mcp list`, both routes | Connected, against a registry on the same machine |
| Codex 0.180.0-alpha.5.1, both routes: `codex mcp add`, `codex mcp list` | Configuration accepted. No session was started, so the connection itself is untested |
| MCP SDK client 2.6.0, protocol 2025-11-25 and 2026-07-28 | list and call pass |
| Python `urllib` and `requests` with their default User-Agent | Reach `/api/v1` and `/mcp` |
| Claude Desktop, Cursor, VS Code, GitHub Copilot | Not run. Formats come from their documentation |
| `server.json` | Valid against the official schema (2025-12-11). `mcp-publisher validate` was not run |
| Skill | Valid with `claude plugin validate` and `gh skill publish --dry-run`. How often it triggers has not been measured |
| `npx -y koby-mcp` | Not run: it needs the published package |

Repeat after release: `npm run check`, then `claude mcp add --transport http koby https://koby.page/mcp` and `claude mcp list` to confirm the hosted endpoint connects.
