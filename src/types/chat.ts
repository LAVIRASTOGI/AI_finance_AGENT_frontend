export type Tool = { toolName: string; result: { success: boolean; error?: string } };
export type ChatResult = { reply: string; toolsUsed: Tool[] };

export type ChatMessage = { id: number; role: 'user' | 'agent'; body: string; writes?: boolean; tools?: Tool[]; error?: boolean };
