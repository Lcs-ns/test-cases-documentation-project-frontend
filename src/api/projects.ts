import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Project } from '@/types/models';

export const projectsApi = {
  list: (params?: { workspaceId?: string; search?: string; page?: number; limit?: number }) =>
    unwrap<Paginated<Project>>(http.get('/projects', { params })),

  get: (id: string) => unwrap<Project>(http.get(`/projects/${id}`)),

  create: (input: { workspaceId: string; name: string; key: string; description?: string }) =>
    unwrap<Project>(http.post('/projects', input)),

  update: (id: string, input: { name?: string; description?: string; isActive?: boolean }) =>
    unwrap<Project>(http.patch(`/projects/${id}`, input)),

  remove: (id: string) => http.delete(`/projects/${id}`),
};
