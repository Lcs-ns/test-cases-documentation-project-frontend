import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Priority, TestCase, TestCaseStatus } from '@/types/models';

export interface TestCaseListParams {
  projectId: string;
  suiteId?: string;
  status?: TestCaseStatus;
  priority?: Priority;
  ownerId?: string;
  search?: string;
  tagIds?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateTestCaseInput {
  projectId: string;
  suiteId?: string | null;
  code: string;
  title: string;
  description?: string;
  preconditions?: string;
  expectedResult?: string;
  priority?: Priority;
  status?: TestCaseStatus;
  estimatedTime?: number | null;
  ownerId?: string | null;
  steps?: Array<{ order: number; action: string; expectedResult?: string | null; data?: string | null }>;
  tagIds?: string[];
}

export const testCasesApi = {
  list: (params: TestCaseListParams) =>
    unwrap<Paginated<TestCase>>(http.get('/test-cases', { params })),

  get: (id: string) => unwrap<TestCase>(http.get(`/test-cases/${id}`)),

  create: (input: CreateTestCaseInput) => unwrap<TestCase>(http.post('/test-cases', input)),

  update: (id: string, input: Partial<Omit<CreateTestCaseInput, 'projectId' | 'code'>>) =>
    unwrap<TestCase>(http.patch(`/test-cases/${id}`, input)),

  remove: (id: string) => http.delete(`/test-cases/${id}`),
};
