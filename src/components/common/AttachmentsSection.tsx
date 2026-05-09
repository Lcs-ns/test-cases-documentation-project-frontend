import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileText, Image as ImageIcon, Paperclip, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { attachmentsApi, toApiError } from '@/api';
import { formatBytes, timeAgo } from '@/lib/utils';

export function AttachmentsSection({
  testCaseId,
  testRunResultId,
}: {
  testCaseId?: string;
  testRunResultId?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const queryKey = ['attachments', { testCaseId, testRunResultId }];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => attachmentsApi.list({ testCaseId, testRunResultId }),
  });

  const upload = useMutation({
    mutationFn: (file: File) => attachmentsApi.upload(file, { testCaseId, testRunResultId }),
    onSuccess: () => {
      toast.success('File uploaded');
      qc.invalidateQueries({ queryKey });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => attachmentsApi.remove(id),
    onSuccess: () => {
      toast.success('Attachment removed');
      qc.invalidateQueries({ queryKey });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload.mutate(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Evidence</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Attachments</h3>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Upload className="h-3.5 w-3.5" />}
            loading={upload.isPending}
            onClick={() => inputRef.current?.click()}
          >
            Upload
          </Button>
          <input ref={inputRef} type="file" hidden onChange={handleSelect} />
        </div>
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <p className="text-xs text-text-muted">Loading…</p>
        ) : !data || data.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <Paperclip className="mx-auto h-5 w-5 text-text-muted" />
            <p className="mt-2 text-xs text-text-muted">No attachments yet</p>
            <p className="mt-1 text-[11px] text-text-muted">Upload screenshots, logs, or HARs (max 10 MB).</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {data.map((a) => {
              const isImage = a.mimeType.startsWith('image/');
              return (
                <li
                  key={a.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-white/[0.02] p-3"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-white/[0.04] text-text-secondary">
                    {isImage ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text-primary">{a.fileName}</p>
                    <p className="text-[11px] text-text-muted">
                      <span className="font-mono">{formatBytes(a.fileSize)}</span> · {a.mimeType} ·{' '}
                      {timeAgo(a.createdAt)}
                    </p>
                  </div>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-primary"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <button
                    onClick={() => remove.mutate(a.id)}
                    className="rounded-md p-1.5 text-text-muted hover:bg-status-red/10 hover:text-status-red"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
