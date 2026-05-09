export type Role = 'ADMIN' | 'QA' | 'VIEWER';
export type WorkspaceRole = 'ADMIN' | 'QA' | 'VIEWER';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TestCaseStatus = 'DRAFT' | 'ACTIVE' | 'DEPRECATED' | 'ARCHIVED';
export type AutomationType = 'PLAYWRIGHT' | 'CYPRESS' | 'SELENIUM' | 'OTHER';
export type RunType = 'MANUAL' | 'AUTOMATED' | 'MIXED';
export type RunStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'ABORTED';
export type ResultStatus = 'PENDING' | 'PASSED' | 'FAILED' | 'SKIPPED' | 'BLOCKED' | 'FLAKY';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { members: number; projects: number };
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'role'>;
}

export interface WorkspaceWithMembers extends Workspace {
  members: WorkspaceMember[];
  projects?: Project[];
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { testCases: number; testSuites: number; testRuns: number };
}

export interface TestSuite {
  id: string;
  projectId: string;
  parentId: string | null;
  name: string;
  description?: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  children?: TestSuite[];
  _count?: { testCases: number; children: number };
}

export interface Tag {
  id: string;
  name: string;
  color?: string | null;
  createdAt: string;
}

export interface TestCaseStep {
  id: string;
  testCaseId: string;
  order: number;
  action: string;
  expectedResult?: string | null;
  data?: string | null;
}

export interface TestCaseTag {
  testCaseId: string;
  tagId: string;
  tag: Tag;
}

export interface AutomationTarget {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  type: AutomationType;
  repository?: string | null;
  branch?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { mappings: number };
}

export interface AutomatedTestMapping {
  id: string;
  testCaseId: string;
  automationTargetId: string;
  fileName: string;
  testName: string;
  tag?: string | null;
  externalId?: string | null;
  lastSyncAt?: string | null;
  createdAt: string;
  updatedAt: string;
  automationTarget?: AutomationTarget;
  testCase?: Pick<TestCase, 'id' | 'code' | 'title'>;
}

export interface TestCase {
  id: string;
  projectId: string;
  suiteId?: string | null;
  code: string;
  title: string;
  description?: string | null;
  preconditions?: string | null;
  expectedResult?: string | null;
  priority: Priority;
  status: TestCaseStatus;
  estimatedTime?: number | null;
  ownerId?: string | null;
  createdAt: string;
  updatedAt: string;
  suite?: Pick<TestSuite, 'id' | 'name'> | null;
  owner?: Pick<User, 'id' | 'name' | 'email'> | null;
  steps?: TestCaseStep[];
  tags?: TestCaseTag[];
  automationMappings?: AutomatedTestMapping[];
  project?: Pick<Project, 'id' | 'name' | 'key'>;
  _count?: { automationMappings: number; comments: number; attachments: number };
}

export interface TestRun {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  type: RunType;
  status: RunStatus;
  startedAt?: string | null;
  finishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  results?: TestRunResult[];
  project?: Pick<Project, 'id' | 'name' | 'key'>;
  _count?: { results: number };
}

export interface TestRunResult {
  id: string;
  testRunId: string;
  testCaseId: string;
  executorId?: string | null;
  status: ResultStatus;
  duration?: number | null;
  errorMessage?: string | null;
  stackTrace?: string | null;
  executedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  testCase?: Pick<TestCase, 'id' | 'code' | 'title'>;
  executor?: Pick<User, 'id' | 'name' | 'email'> | null;
}

export interface Comment {
  id: string;
  authorId: string;
  testCaseId?: string | null;
  testRunResultId?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  author?: Pick<User, 'id' | 'name' | 'email'>;
}

export interface Attachment {
  id: string;
  uploaderId: string;
  testCaseId?: string | null;
  testRunResultId?: string | null;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  createdAt: string;
  uploader?: Pick<User, 'id' | 'name' | 'email'>;
}
