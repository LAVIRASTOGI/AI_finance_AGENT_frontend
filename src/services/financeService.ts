import type { Allocation, Budget, Category, Entry, Goal, Holding, Investment, Period, Summary, Transaction, TransactionType } from '../types/finance';
import { ApiError } from '../utils/errors';
import type { ApiRequest, RequestFields } from './apiClient';

export function financeService(send: ApiRequest) {
  const query = (period: Period, type?: TransactionType, category?: string) =>
    `?month=${period.month}&year=${period.year}${type ? `&type=${type}` : ''}${category ? `&category=${encodeURIComponent(category)}` : ''}`;
  const record = (route: string, id?: string) => id ? `${route}/${encodeURIComponent(id)}` : route;
  return {
    summary: (period: Period) => send<Summary>(`/analytics/summary${query(period)}`),
    categories: (period: Period) => send<Category[]>(`/analytics/categories${query(period)}`),
    allocation: (period: Period) => send<Allocation[]>(`/analytics/investments${query(period)}`),
    transactions: (period: Period, type?: TransactionType, category?: string) => send<Transaction[]>(`/transactions${query(period, type, category)}`),
    transaction: (id: string) => send<Transaction>(record('/transactions', id)),
    saveTransaction: (body: RequestFields, id?: string) => send<Transaction>(record('/transactions', id), id ? 'PATCH' : 'POST', body),
    deleteTransaction: (id: string) => send(record('/transactions', id), 'DELETE'),
    budgets: (period: Period) => send<Budget[]>(`/budgets${query(period)}`),
    saveBudget: (body: RequestFields) => send('/budgets', 'POST', body),
    deleteBudget: (id: string) => send(record('/budgets', id), 'DELETE'),
    investments: async (type?: string) => {
      try { return await send<Holding[]>(`/investments${type ? `?type=${encodeURIComponent(type)}` : ''}`); }
      catch (error) {
        if (error instanceof ApiError && error.status === 404 && error.message === 'No investments found') return [];
        throw error;
      }
    },
    investment: (id: string) => send<Investment>(record('/investments', id)),
    saveInvestment: (body: RequestFields, id?: string) => send<Investment>(record('/investments', id), id ? 'PATCH' : 'POST', body),
    history: (id: string, period?: Period) => send<Entry[]>(`${record('/investments', id)}/transactions${period ? query(period) : ''}`),
    recordInvestment: (id: string, body: RequestFields) => send<Entry>(`${record('/investments', id)}/transactions`, 'POST', body),
    goals: () => send<Goal[]>('/savings-goals'),
    saveGoal: (body: RequestFields, id?: string) => send(record('/savings-goals', id), id ? 'PATCH' : 'POST', body),
    contributeToGoal: (id: string, body: RequestFields) => send<Entry>(`${record('/savings-goals', id)}/contributions`, 'POST', body),
  };
}
