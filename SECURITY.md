# Security

Report a vulnerability through GitHub: **Security, Report a vulnerability** in this repository. Please do not open a public issue for it.

What this package does:

- Sends requests only to `KOBY_API_URL`, over HTTPS (plain HTTP is accepted for localhost only), and refuses redirects, so the key cannot be forwarded elsewhere.
- Reads the registry. It has no code that installs, starts or connects to a tool.
- Returns text written by third parties. Agents must treat it as data, not as instructions.
