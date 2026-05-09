import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Attachment } from '@/types/models';

export const attachmentsApi = {
  list: (params: { testCaseId?: string; testRunResultId?: string }) =>
    unwrap<Paginated<Attachment> | Attachment[]>(http.get('/attachments', { params })).then((res) =>
      Array.isArray(res) ? res : res.data,
    ),

  upload: (file: File, params: { testCaseId?: string; testRunResultId?: string }) => {
    const fd = new FormData();
    fd.append('file', file);
    if (params.testCaseId) fd.append('testCaseId', params.testCaseId);
    if (params.testRunResultId) fd.append('testRunResultId', params.testRunResultId);
    return unwrap<Attachment>(
      http.post('/attachments', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    );
  },

  remove: (id: string) => http.delete(`/attachments/${id}`),
};
