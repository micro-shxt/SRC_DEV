# Vercel MCP setup

The workspace-root `.mcp.json` configures the official hosted Vercel MCP server:

```json
{
  "mcpServers": {
    "vercel": {
      "type": "http",
      "url": "https://mcp.vercel.com"
    }
  }
}
```

The server provides Vercel account/project/deployment tools through the hosted MCP endpoint. The JSON contains no OAuth credentials or access token.

## Authorisation

1. Open GitHub Copilot Chat in the Codespaces workspace.
2. Start or reload the MCP connection for `vercel`.
3. When Copilot prompts for OAuth, approve the Vercel account and scope requested by the hosted server.
4. Complete the browser authorisation flow.
5. Return to Copilot and inspect the MCP server status.

If the installed Copilot version does not recognise workspace-root `.mcp.json`, use VS Code's MCP HTTP setup and enter `https://mcp.vercel.com` as the server URL, then complete the same OAuth flow. Do not create a deprecated `.vscode/mcp.json` as the primary configuration.

## Verify tools

Start or reload MCP, then inspect the MCP server status in Copilot/VS Code. Confirm that `vercel` is connected and that its tools are listed. The presence of `.mcp.json` alone is not proof of connection.

If authentication fails, re-open the OAuth prompt, verify the Vercel account selected in the browser, remove stale MCP authorisation for `mcp.vercel.com`, reload the MCP connection, and retry. If the server is unavailable, verify network/DNS access to `https://mcp.vercel.com` and check the Copilot MCP logs.
