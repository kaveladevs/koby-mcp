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

CI runs on every push to `main`. The release workflow publishes to npm only when a maintainer starts it and the "release" environment approves it. It uses npm trusted publishing (OpenID Connect), so the repository holds no npm token. Set it up once, before the first release:

1. On npmjs.com, open the package `koby-mcp` → Settings → Trusted publisher → GitHub Actions. Enter the organisation `kaveladevs`, the repository `koby-mcp`, the workflow file `release.yml` and the environment `release`. (For a package that does not exist yet, publish the first version from a laptop, as below, and then add the trusted publisher.)
2. Delete the repository secret `NPM_TOKEN` if one was ever created, and revoke the token on npmjs.com.
3. Optionally, in the package settings, require two-factor authentication and disallow tokens, so that trusted publishing is the only way to publish.

## npm

Preferred: start the "Release to npm" workflow (Actions tab) after the trusted publisher above is set up. It runs the checks and publishes with provenance.

From a laptop (needed once for a package that does not exist yet):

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

The name starts with `page.koby`, so the registry asks for proof that you control `koby.page`: a TXT record on the domain itself (not on a subdomain) that holds a public key. Signing needs OpenSSL 3 or newer. macOS ships LibreSSL as `/usr/bin/openssl`, which cannot do this, so use a build of OpenSSL 3 or 4 (for example Homebrew's) and write its path below as `<openssl>`. `<key file>` is a path outside this repository, for example in a folder only you can read. Never commit the key and never paste it into an issue, a chat or a log.

1. Install the publisher.

```bash
brew install mcp-publisher
```

2. Create the key and print the record.

```bash
umask 077 && <openssl> genpkey -algorithm Ed25519 -out <key file>
```

```bash
echo "v=MCPv1; k=ed25519; p=$(<openssl> pkey -in <key file> -pubout -outform DER | tail -c 32 | base64)"
```

3. Add that line as a TXT record on `koby.page` and wait a few minutes. Check it:

```bash
dig +short TXT koby.page | grep MCPv1
```

4. Sign in and publish. The sign-in lasts five minutes. First look at `mcp-publisher login dns --help`: if this version can read the key from a file, an environment variable or standard input, use that. As far as we know, `mcp-publisher login dns` takes the key only as the argument `--private-key <hex>`; if the help shows no other option, the key is visible to other users of the machine (`ps`) while the command runs, and ends up in the shell history. Then do it on a machine only you use, keep it out of the history, and replace the key afterwards (create a new one, change the TXT record, remove the old record). The key bytes are read from the PEM file like this, which works with OpenSSL 3 and 4:

```bash
<openssl> pkey -in <key file> -outform DER | tail -c 32 | xxd -p -c 64
```

```bash
mcp-publisher login dns --domain koby.page --private-key <the hex printed above>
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
