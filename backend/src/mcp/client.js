import { Client } from "@modelcontextprotocol/sdk/client/index.js";

import {
    StdioClientTransport
} from "@modelcontextprotocol/sdk/client/stdio.js";

import { fileURLToPath } from "node:url";

const serverPath = fileURLToPath(
    new URL(
        "../../../mcp-servers/paint/server.py",
        import.meta.url
    )
);

const client = new Client({
    name: "local-ai-agent",
    version: "1.0.0"
});

export async function connectMCP() {

    const transport = new StdioClientTransport({
        command: "python",
        args: [serverPath]
    });

    await client.connect(transport);

    console.log("MCP Paint Server connected");
}

export async function getMCPTools() {

    const result = await client.listTools();

    return result.tools;
}

export async function callMCPTool(name, args = {}) {

    const result = await client.callTool({
        name: name,
        arguments: args
    });

    if (result.isError) {
        throw new Error(JSON.stringify(result.content));
    }

    return result;
}
