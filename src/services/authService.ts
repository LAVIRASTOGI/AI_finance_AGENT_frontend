import type { Account, AuthResult } from '../types/auth';
import type { ApiRequest } from './apiClient';

export function authService(send: ApiRequest) {
  return {
    register: (name: string, email: string, password: string) => send<AuthResult>('/auth/register', 'POST', { name, email, password }),
    login: (email: string, password: string) => send<AuthResult>('/auth/login', 'POST', { email, password }),
    me: () => send<Account>('/auth/me'),
    logout: () => send<null>('/auth/logout', 'POST'),
  };
}
