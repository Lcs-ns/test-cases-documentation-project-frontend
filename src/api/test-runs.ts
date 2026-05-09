import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { ResultStatus, RunStatus, RunType, TestRun, TestRunResult } from '@/types/models';

export const testRunsApi = {
  list: (params?: {
    projectId?: string;
    status?: RunStatus;
    type?: RunType;
    page?: number;
    limit?: number;
  }) => unwrap<Paginated<TestRun>>(http.get('/test-runs', { params })),

  get: (id: string) => unwrap<TestRun>(http.get(`/test-runs/${id}`)),

  create: (input: {
    projectId: string;
    name: string;
    description?: string;
    type?: RunType;
    testCaseIds: string[];
  }) => unwrap<TestRun>(http.post('/test-runs', input)),

  update: (
    id: string,
    input: { name?: string; description?: string; status?: RunStatus; startedAt?: string; finishedAt?: string },
  ) => unwrap<TestRun>(http.patch(`/test-runs/${id}`, input)),

  remove: (id: string) => http.delete(`/test-runs/${id}`),

  recordResult: (
    runId: string,
    resultId: string,
    input: {
      status: ResultStatus;
      duration?: number;
      errorMessage?: string;
      stackTrace?: string;
      executedAt?: string;
    },
  ) => unwrap<TestRunResult>(http.patch(`/test-runs/${runId}/results/${resultId}`, input)),
};
