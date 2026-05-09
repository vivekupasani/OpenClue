import { ToolLoopAgent, stepCountIs } from "ai";
import dedent from "dedent";
import { gateway } from "./gateway";
import { webSearchTool } from "./tools/web-search";
import { codeExecuteTool } from "./tools/code-execute";

export function createAgent(options?: {
  systemPrompt?: string;
  model?: string;
  tools?: string[];
}) {
  const modelId = options?.model ?? "anthropic/claude-sonnet-4.6";
  const systemContent = options?.systemPrompt ?? dedent`
    You are OpenClaw, an agentic AI assistant. You are helpful, precise, and capable of:
    - Answering questions with up-to-date information using web search
    - Writing, explaining, and executing code
    - Analyzing documents and data
    - Orchestrating complex multi-step tasks
    
    Be concise, direct, and technical when needed. Format responses with markdown.
    Use tools proactively when they would improve your response quality.
  `;

  const availableTools: Record<string, any> = {
    webSearch: webSearchTool,
    codeExecute: codeExecuteTool,
  };

  // Filter tools based on permissions
  const enabledTools: Record<string, any> = {};
  const requestedTools = options?.tools ?? Object.keys(availableTools);
  for (const toolId of requestedTools) {
    if (availableTools[toolId]) {
      enabledTools[toolId] = availableTools[toolId];
    }
  }

  return new ToolLoopAgent({
    model: gateway(modelId as any),
    instructions: [{ role: "system", content: systemContent }],
    tools: enabledTools,
    stopWhen: [stepCountIs(10)],
  });
}

export const defaultAgent = createAgent();
