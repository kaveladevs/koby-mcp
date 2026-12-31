# Publishing checklist

Nothing below has been published. Each step is the owner's to run. Do not say Koby is listed anywhere until the check at the end of that section succeeds.

## Checked on 31 December 2026

- `https://koby.page/mcp` is live and answers `initialize`.
- The npm name `koby-mcp`, the GitHub name `kaveladevs/koby-mcp` and the registry name `page.koby/koby` are free.
- The name `page.koby/koby` is final. The registry requires `mcpName` in `package.json` to equal the name in `server.json`, and a published npm version can never be changed. The alternative name `io.github.kaveladevs/koby-mcp` would need a new npm version.

## GitHub

The repository exists and is private. Read it and its history once more, then make it public:

```bash
gh repo edit kaveladevs/koby-mcp --visibility public --accept-visibility-change-consequences
```

CI runs on every push to `main`. The release workflow publishes to npm only when a maintainer starts it and needs the secret `NPM_TOKEN`; publishing from a laptop, as below, does not need it.

## npm

```bash
npm run check
```

```bash
npm login
```

```bash
npm publish --access public
```

Check: `npm view koby-mcp version` prints the version.

## Official MCP Registry

The name starts with `page.koby`, so the registry asks for proof that you control `koby.page`: a TXT record on the domain itself (not on a subdomain) that holds a public key. Signing needs OpenSSL 3 or newer. macOS ships LibreSSL as `/usr/bin/openssl`, which cannot do this, so the commands call Homebrew's.

1. Install the publisher.

```bash
brew install mcp-publisher
```

2. Create the key outside the repository and print the record.

```bash
mkdir -p ~/.config/koby && /opt/homebrew/bin/openssl genpkey -algorithm Ed25519 -out ~/.config/koby/mcp-registry-key.pem && chmod 600 ~/.config/koby/mcp-registry-key.pem
```

```bash
echo "v=MCPv1; k=ed25519; p=$(/opt/homebrew/bin/openssl pkey -in ~/.config/koby/mcp-registry-key.pem -pubout -outform DER | tail -c 32 | base64)"
```

3. Add that line as a TXT record on `koby.page` and wait a few minutes. Check it:

```bash
dig +short TXT koby.page | grep MCPv1
```

4. Sign in and publish. The sign-in lasts five minutes. The registry's own guide reads the key from OpenSSL's text output; OpenSSL 4 prints that differently, so this command reads the key bytes instead and works with both.

```bash
mcp-publisher login dns --domain koby.page --private-key "$(/opt/homebrew/bin/openssl pkey -in ~/.config/koby/mcp-registry-key.pem -outform DER | tail -c 32 | xxd -p -c 64)"
```

```bash
mcp-publisher publish
```

5. Check: `curl "https://registry.modelcontextprotocol.io/v0.1/servers/page.koby%2Fkoby/versions/latest"`

Every change needs a new version in `package.json` and `server.json`. To retire a version: `mcp-publisher status --status deprecated page.koby/koby 0.1.0`. When you replace the key, remove the old TXT record: the registry tries a stale one first and fails.

## GitHub MCP Registry

This is a list curated by GitHub, not a copy of the official registry. Publish to the official registry first, then ask for a listing: `partnerships@github.com`, or the discussion at [github/github-mcp-server#1257](https://github.com/github/github-mcp-server/discussions/1257). Neither route guarantees a listing. Once listed, later versions sync by themselves.

Check: `https://api.mcp.github.com/v0.1/servers?search=koby`

### Submission text

> **Koby** (`page.koby/koby`): a read-only registry of tools for AI agents. An agent describes a task and conditions such as free, commercial use or local, and gets tools whose cost, licence and platform are backed by official sources. Hosted Streamable HTTP server without sign-in, MIT-licensed stdio adapter, six tools, all marked read-only. Repository: github.com/kaveladevs/koby-mcp.
