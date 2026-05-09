import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquarePlus, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { commentsApi, toApiError } from '@/api';
import { useAuth } from '@/contexts/AuthContext';
import { timeAgo } from '@/lib/utils';

export function CommentsSection({
  testCaseId,
  testRunResultId,
}: {
  testCaseId?: string;
  testRunResultId?: string;
}) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState('');

  const queryKey = ['comments', { testCaseId, testRunResultId }];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => commentsApi.list({ testCaseId, testRunResultId, limit: 100 }),
  });

  const create = useMutation({
    mutationFn: () => commentsApi.create({ content, testCaseId, testRunResultId }),
    onSuccess: () => {
      setContent('');
      qc.invalidateQueries({ queryKey });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => commentsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Discussion</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Comments</h3>
          </div>
          <span className="font-mono text-[10px] text-text-muted">{data?.meta.total ?? 0}</span>
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        {/* Composer */}
        <div className="flex gap-3">
          {user && <Avatar name={user.name} />}
          <div className="flex-1">
            <Textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Leave a comment, observation, or question…"
            />
            <div className="mt-2 flex justify-end">
              <Button
                size="sm"
                onClick={() => content.trim() && create.mutate()}
                loading={create.isPending}
                disabled={!content.trim()}
                leftIcon={<Send className="h-3.5 w-3.5" />}
              >
                Post comment
              </Button>
            </div>
          </div>
        </div>

        {/* List */}
        {isLoading ? (
          <p className="text-xs text-text-muted">Loading…</p>
        ) : !data || data.data.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <MessageSquarePlus className="mx-auto h-5 w-5 text-text-muted" />
            <p className="mt-2 text-xs text-text-muted">Start the conversation</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.data.map((c) => (
              <li key={c.id} className="flex gap-3">
                <Avatar name={c.author?.name ?? '?'} />
                <div className="flex-1 rounded-xl border border-border bg-white/[0.02] p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-text-primary">{c.author?.name}</span>
                      <span className="font-mono text-[10px] text-text-muted">{timeAgo(c.createdAt)}</span>
                    </div>
                    {user?.id === c.authorId && (
                      <button
                        onClick={() => remove.mutate(c.id)}
                        className="text-text-muted hover:text-status-red"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-text-secondary">{c.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
