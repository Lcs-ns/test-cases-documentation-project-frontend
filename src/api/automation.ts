import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { AutomatedTestMapping, AutomationTarget, AutomationType } from '@/types/models';

export const automationApi = {
  listTargets: (params?: { projectId?: string; page?: number; limit?: number }) =>
    unwrap<Paginated<AutomationTarget>>(http.get('/automation/targets', { params })),

  getTarget: (id: string) =>
    unwrap<AutomationTarget & { mappings: AutomatedTestMapping[] }>(http.get(`/automation/targets/${id}`)),

  createTarget: (input: {
    projectId: string;
    name: string;
    description?: string;
    type?: AutomationType;
    repository?: string;
    branch?: string;
  }) => unwrap<AutomationTarget>(http.post('/automation/targets', input)),

  updateTarget: (
    id: string,
    input: {
      name?: string;
      description?: string;
      type?: AutomationType;
      repository?: string;
      branch?: string;
      isActive?: boolean;
    },
  ) => unwrap<AutomationTarget>(http.patch(`/automation/targets/${id}`, input)),

  removeTarget: (id: string) => http.delete(`/automation/targets/${id}`),

  listMappings: (params?: { projectId?: string; testCaseId?: string }) =>
    unwrap<Paginated<AutomatedTestMapping>>(http.get('/automation/mappings', { params })),

  createMapping: (input: {
    testCaseId: string;
    automationTargetId: string;
    fileName: string;
    testName: string;
    tag?: string;
    externalId?: string;
  }) => unwrap<AutomatedTestMapping>(http.post('/automation/mappings', input)),

  updateMapping: (
    id: string,
    input: { fileName?: string; testName?: string; tag?: string; externalId?: string; lastSyncAt?: string },
  ) => unwrap<AutomatedTestMapping>(http.patch(`/automation/mappings/${id}`, input)),

  removeMapping: (id: string) => http.delete(`/automation/mappings/${id}`),
};
