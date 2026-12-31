# Publishing checklist

Nothing below has been done. Each step needs the owner's go-ahead. Do not say Koby is listed anywhere until the check at the end of that section succeeds.

## Before the first release

- `https://koby.page/mcp` is live and answers `initialize`.
- The name `page.koby/koby` is final. The registry requires `mcpName` in `package.json` to equal the name in `server.json`, and a published npm version can never be changed. The alternative name `io.github.kaveladevs/koby-mcp` needs a new npm version.
- The npm name `koby-mcp` is free.

## npm

```bash
npm run check
```

```bash
npm publish --access public
```

## Official MCP Registry

1. Create an Ed25519 key with OpenSSL 3 (the version built into macOS cannot). Keep `key.pem` out of the repository.
2. Prove the domain: a TXT record on `koby.page` with `v=MCPv1; k=ed25519; p=<public key>`, or the same line at `https://koby.page/.well-known/mcp-registry-auth`.
3. Check, sign in and publish:

```bash
mcp-publisher validate --offline server.json
```

```bash
mcp-publisher login dns --domain koby.page
```

```bash
mcp-publisher publish
```

4. Check: `curl "https://registry.modelcontextprotocol.io/v0.1/servers/page.koby%2Fkoby/versions/latest"`

The login token lasts five minutes. Every change needs a new version. To retire a version: `mcp-publisher status --status deprecated page.koby/koby 0.1.0`.

## GitHub MCP Registry

This is a list curated by GitHub, not a copy of the official registry. Publish to the official registry first, then ask for a listing: `partnerships@github.com`, or the discussion at [github/github-mcp-server#1257](https://github.com/github/github-mcp-server/discussions/1257). Neither route guarantees a listing. Once listed, later versions sync by themselves.

Check: `https://api.mcp.github.com/v0.1/servers?search=koby`

### Submission text

> **Koby** (`page.koby/koby`): a read-only registry of tools for AI agents. An agent describes a task and conditions such as free, commercial use or local, and gets tools whose cost, licence and platform are backed by official sources. Hosted Streamable HTTP server without sign-in, MIT-licensed stdio adapter, six tools, all marked read-only. Repository: github.com/kaveladevs/koby-mcp.
