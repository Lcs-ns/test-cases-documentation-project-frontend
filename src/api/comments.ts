import { http, unwrap } from './client';
import type { Paginated } from '@/types/api';
import type { Comment } from '@/types/models';

export const commentsApi = {
  list: (params: { testCaseId?: string; testRunResultId?: string; page?: number; limit?: number }) =>
    unwrap<Paginated<Comment>>(http.get('/comments', { params })),

  create: (input: { content: string; testCaseId?: string; testRunResultId?: string }) =>
    unwrap<Comment>(http.post('/comments', input)),

  update: (id: string, content: string) => unwrap<Comment>(http.patch(`/comments/${id}`, { content })),

  remove: (id: string) => http.delete(`/comments/${id}`),
};
