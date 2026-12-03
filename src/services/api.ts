import type { ChatResult } from '../types/chat';
import { createRequest, type SessionOptions } from './apiClient';
import { authService } from './authService';
import { financeService } from './financeService';

export function createApi(baseUrl: string, options?: SessionOptions) {
  const send = createRequest(baseUrl, options);
  return {
    ...authService(send),
    ...financeService(send),
    health: () => send<{ database: string }>('/health'),
    chat: (message: string, allowWrites: boolean) => send<ChatResult>('/chat', 'POST', { message, allowWrites }, 180000),
  };
}

export type Api = ReturnType<typeof createApi>;
