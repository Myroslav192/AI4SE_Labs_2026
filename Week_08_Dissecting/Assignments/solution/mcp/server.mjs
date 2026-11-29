import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod/v4';

const server = new McpServer({ name: 'lab08_word_count', version: '1.0.0' });

server.registerTool(
  'count_words',
  {
    description:
      'Count nonempty whitespace-separated groups in text. Empty or whitespace-only text returns zero. No files, commands, or external services are used.',
    inputSchema: { text: z.string().describe('The text to count; whitespace follows JavaScript \\s.') },
    outputSchema: { count: z.number().int().nonnegative() },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ text }) => {
    const count = text.match(/\S+/gu)?.length ?? 0;
    return {
      content: [{ type: 'text', text: `Word count: ${count}` }],
      structuredContent: { count },
    };
  },
);

async function main() {
  await server.connect(new StdioServerTransport());
  process.stdin.once('end', async () => {
    await server.close();
    console.error('lab08_word_count: stdin closed; server stopped.');
  });
}

main().catch((error) => {
  console.error('lab08_word_count:', error.message);
  process.exitCode = 1;
});
