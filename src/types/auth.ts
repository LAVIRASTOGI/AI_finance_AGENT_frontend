export type Account = { id: string; name: string; email: string; currency: string; timezone: string };
export type AuthResult = { user: Account; token?: string };

export type Session = { account: Account; url: string; token?: string };
export type Credentials = { name?: string; email: string; password: string; server: string };
