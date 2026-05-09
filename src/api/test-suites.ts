import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { TestSuite } from '@/types/models';

export const testSuitesApi = {
  list: (params: { projectId: string; parentId?: string | null; page?: number; limit?: number }) =>
    unwrap<Paginated<TestSuite>>(http.get('/test-suites', { params })),

  get: (id: string) => unwrap<TestSuite>(http.get(`/test-suites/${id}`)),

  create: (input: {
    projectId: string;
    parentId?: string | null;
    name: string;
    description?: string;
    order?: number;
  }) => unwrap<TestSuite>(http.post('/test-suites', input)),

  update: (
    id: string,
    input: { name?: string; description?: string; parentId?: string | null; order?: number },
  ) => unwrap<TestSuite>(http.patch(`/test-suites/${id}`, input)),

  remove: (id: string) => http.delete(`/test-suites/${id}`),
};
