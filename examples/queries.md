# Example queries

| Ask | Constraints applied |
| --- | --- |
| Need to convert 300 PDFs to Markdown locally, commercial use allowed, no paid API | `execution: local`, `commercial_use`, `free_only` |
| Free tool that extracts tables from scanned PDFs on macOS with a CLI or MCP interface | `free_only`, `platforms: [macos]`, `interfaces: [cli, mcp]` |
| type:mcp price:free spreadsheet | `interfaces: [mcp]`, `free_only` |
| license:mit compare two CSV files | `licenses: [MIT]` |

Conditions in the text are detected and echoed in `interpreted`. Conditions sent in `constraints` win over the text.
