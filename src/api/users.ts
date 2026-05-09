import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Role, User } from '@/types/models';

export const usersApi = {
  list: (params?: { search?: string; role?: Role; page?: number; limit?: number }) =>
    unwrap<Paginated<User>>(http.get('/users', { params })),

  get: (id: string) => unwrap<User>(http.get(`/users/${id}`)),

  update: (id: string, input: { name?: string; email?: string }) =>
    unwrap<User>(http.patch(`/users/${id}`, input)),

  changePassword: (currentPassword: string, newPassword: string) =>
    http.post('/users/change-password', { currentPassword, newPassword }),
};
