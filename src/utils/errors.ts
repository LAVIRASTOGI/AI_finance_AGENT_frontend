export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.';
