# Koby REST API in short

Read this when the Koby MCP tools are not available. No key is needed.

```http
POST https://koby.page/api/v1/search
Content-Type: application/json

{
  "query": "extract tables from scanned PDFs into CSV",
  "constraints": { "free_only": true, "commercial_use": true, "execution": "local", "platforms": ["macos"], "interfaces": ["cli", "mcp"] },
  "limit": 5
}
```

| Request | Returns |
| --- | --- |
| `GET /api/v1/tools/{slug}` | full record with evidence |
| `GET /api/v1/tools/{slug}/integration` | install and connection data |
| `GET /api/v1/tools/{slug}/alternatives` | tools for the same tasks |
| `POST /api/v1/compare` with `{"slugs": ["a", "b"]}` | field-by-field comparison |
| `GET /api/v1/changes?since=2026-12-01T00:00:00Z` | recent changes |

Errors are JSON with a stable `code`. On `rate_limited`, wait for the number of seconds in `Retry-After`. The full description is at https://koby.page/api/v1/openapi.json.
