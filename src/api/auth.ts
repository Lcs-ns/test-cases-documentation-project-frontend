import { http, unwrap } from './client';
import type { AuthTokens, User } from '@/types/models';

export const authApi = {
  login: (email: string, password: string) =>
    unwrap<AuthTokens>(http.post('/auth/login', { email, password })),

  register: (name: string, email: string, password: string) =>
    unwrap<AuthTokens>(http.post('/auth/register', { name, email, password })),

  refresh: (refreshToken: string) =>
    unwrap<{ accessToken: string; refreshToken: string }>(http.post('/auth/refresh', { refreshToken })),

  logout: (refreshToken?: string) => http.post('/auth/logout', refreshToken ? { refreshToken } : {}),

  me: () => unwrap<User>(http.get('/auth/me')),
};
