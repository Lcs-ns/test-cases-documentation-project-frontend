import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Tag } from '@/types/models';

export const tagsApi = {
  list: (params?: { search?: string; page?: number; limit?: number }) =>
    unwrap<Paginated<Tag>>(http.get('/tags', { params })),

  get: (id: string) => unwrap<Tag>(http.get(`/tags/${id}`)),

  create: (input: { name: string; color?: string }) => unwrap<Tag>(http.post('/tags', input)),

  update: (id: string, input: { name?: string; color?: string }) =>
    unwrap<Tag>(http.patch(`/tags/${id}`, input)),

  remove: (id: string) => http.delete(`/tags/${id}`),
};
