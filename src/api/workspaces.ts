import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Workspace, WorkspaceMember, WorkspaceRole, WorkspaceWithMembers } from '@/types/models';

export const workspacesApi = {
  list: (params?: { search?: string; page?: number; limit?: number }) =>
    unwrap<Paginated<Workspace>>(http.get('/workspaces', { params })),

  get: (id: string) => unwrap<WorkspaceWithMembers>(http.get(`/workspaces/${id}`)),

  create: (input: { name: string; slug: string; description?: string }) =>
    unwrap<Workspace>(http.post('/workspaces', input)),

  update: (id: string, input: { name?: string; description?: string }) =>
    unwrap<Workspace>(http.patch(`/workspaces/${id}`, input)),

  remove: (id: string) => http.delete(`/workspaces/${id}`),

  addMember: (id: string, input: { userId: string; role: WorkspaceRole }) =>
    unwrap<WorkspaceMember>(http.post(`/workspaces/${id}/members`, input)),

  updateMember: (id: string, userId: string, role: WorkspaceRole) =>
    unwrap<WorkspaceMember>(http.patch(`/workspaces/${id}/members/${userId}`, { role })),

  removeMember: (id: string, userId: string) => http.delete(`/workspaces/${id}/members/${userId}`),
};
