import { Badge, type BadgeTone } from './Badge';
import type { Priority, ResultStatus, RunStatus, RunType, TestCaseStatus } from '@/types/models';

const PRIORITY_TONE: Record<Priority, BadgeTone> = {
  LOW: 'blue',
  MEDIUM: 'amber',
  HIGH: 'red',
  CRITICAL: 'red',
};

const STATUS_TONE: Record<TestCaseStatus, BadgeTone> = {
  DRAFT: 'gray',
  ACTIVE: 'green',
  DEPRECATED: 'amber',
  ARCHIVED: 'neutral',
};

const RUN_STATUS_TONE: Record<RunStatus, BadgeTone> = {
  PENDING: 'gray',
  IN_PROGRESS: 'blue',
  COMPLETED: 'green',
  ABORTED: 'red',
};

const RUN_TYPE_TONE: Record<RunType, BadgeTone> = {
  MANUAL: 'violet',
  AUTOMATED: 'accent',
  MIXED: 'amber',
};

const RESULT_TONE: Record<ResultStatus, BadgeTone> = {
  PENDING: 'gray',
  PASSED: 'green',
  FAILED: 'red',
  SKIPPED: 'neutral',
  BLOCKED: 'amber',
  FLAKY: 'violet',
};

export function PriorityBadge({ value }: { value: Priority }) {
  return (
    <Badge tone={PRIORITY_TONE[value]} dot>
      {value}
    </Badge>
  );
}

export function StatusBadge({ value }: { value: TestCaseStatus }) {
  return <Badge tone={STATUS_TONE[value]}>{value}</Badge>;
}

export function RunStatusBadge({ value }: { value: RunStatus }) {
  return (
    <Badge tone={RUN_STATUS_TONE[value]} dot>
      {value.replace('_', ' ')}
    </Badge>
  );
}

export function RunTypeBadge({ value }: { value: RunType }) {
  return <Badge tone={RUN_TYPE_TONE[value]}>{value}</Badge>;
}

export function ResultBadge({ value }: { value: ResultStatus }) {
  return (
    <Badge tone={RESULT_TONE[value]} dot>
      {value}
    </Badge>
  );
}
