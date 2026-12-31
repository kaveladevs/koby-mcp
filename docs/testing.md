# What was tested

31 December 2026, macOS, Node.js 24.19, against a registry running on the same machine. The hosted address and the npm package are not published yet.

| Check | Result |
| --- | --- |
| Claude Code 2.1.358, hosted server over HTTP: `claude mcp add`, `claude mcp list` | Connected |
| Claude Code 2.1.358, local adapter over stdio | Connected |
| Claude Code 2.1.358, one agent turn over HTTP: find a tool, read its record, report what is unknown | Worked. The agent did not try to install anything |
| Codex 0.180.0-alpha.5.1, both servers: `codex mcp add`, `codex mcp list` | Configuration accepted. No session was started, so the connection itself is untested |
| MCP SDK client 2.6.0, protocol 2025-11-25 and 2026-07-28 | list and call pass |
| Adapter and hosted server compared: tool names, descriptions, inputs, annotations, results | Equal |
| Claude Desktop, Cursor, VS Code, GitHub Copilot | Not run. Formats come from their documentation |
| `server.json` | Valid against the official schema (2025-12-11) |
| Skill | Valid with `claude plugin validate` and `gh skill publish --dry-run`. How often it triggers has not been measured |

Repeat after release: `npm run check`, then `claude mcp add` with the public address.
