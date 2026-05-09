import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { workspacesApi, projectsApi } from '@/api';
import type { Project, Workspace } from '@/types/models';
import { useAuth } from './AuthContext';

const WS_KEY = 'tc.activeWorkspace';
const PROJ_KEY = 'tc.activeProject';

interface WorkspaceContextValue {
  workspaces: Workspace[];
  projects: Project[];
  activeWorkspace: Workspace | null;
  activeProject: Project | null;
  setActiveWorkspace: (id: string | null) => void;
  setActiveProject: (id: string | null) => void;
  workspacesLoading: boolean;
  projectsLoading: boolean;
  reloadWorkspaces: () => void;
  reloadProjects: () => void;
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [activeWorkspaceId, setActiveWorkspaceIdState] = React.useState<string | null>(
    () => localStorage.getItem(WS_KEY),
  );
  const [activeProjectId, setActiveProjectIdState] = React.useState<string | null>(
    () => localStorage.getItem(PROJ_KEY),
  );

  const wsQuery = useQuery({
    queryKey: ['workspaces', { all: true }],
    queryFn: () => workspacesApi.list({ limit: 100 }),
    enabled: isAuthenticated,
  });

  const projQuery = useQuery({
    queryKey: ['projects', { workspaceId: activeWorkspaceId }],
    queryFn: () => projectsApi.list({ workspaceId: activeWorkspaceId!, limit: 100 }),
    enabled: isAuthenticated && !!activeWorkspaceId,
  });

  const workspaces = wsQuery.data?.data ?? [];
  const projects = projQuery.data?.data ?? [];

  // Auto-pick first workspace
  React.useEffect(() => {
    if (!isAuthenticated) return;
    if (!workspaces.length) return;
    if (!activeWorkspaceId || !workspaces.find((w) => w.id === activeWorkspaceId)) {
      const first = workspaces[0]!.id;
      setActiveWorkspaceIdState(first);
      localStorage.setItem(WS_KEY, first);
    }
  }, [isAuthenticated, workspaces, activeWorkspaceId]);

  // Auto-pick first project
  React.useEffect(() => {
    if (!isAuthenticated || !activeWorkspaceId) return;
    if (!projects.length) {
      if (activeProjectId) {
        setActiveProjectIdState(null);
        localStorage.removeItem(PROJ_KEY);
      }
      return;
    }
    if (!activeProjectId || !projects.find((p) => p.id === activeProjectId)) {
      const first = projects[0]!.id;
      setActiveProjectIdState(first);
      localStorage.setItem(PROJ_KEY, first);
    }
  }, [isAuthenticated, projects, activeProjectId, activeWorkspaceId]);

  const setActiveWorkspace = React.useCallback((id: string | null) => {
    if (id) localStorage.setItem(WS_KEY, id);
    else localStorage.removeItem(WS_KEY);
    setActiveWorkspaceIdState(id);
    setActiveProjectIdState(null);
    localStorage.removeItem(PROJ_KEY);
  }, []);

  const setActiveProject = React.useCallback((id: string | null) => {
    if (id) localStorage.setItem(PROJ_KEY, id);
    else localStorage.removeItem(PROJ_KEY);
    setActiveProjectIdState(id);
  }, []);

  const value: WorkspaceContextValue = {
    workspaces,
    projects,
    activeWorkspace: workspaces.find((w) => w.id === activeWorkspaceId) ?? null,
    activeProject: projects.find((p) => p.id === activeProjectId) ?? null,
    setActiveWorkspace,
    setActiveProject,
    workspacesLoading: wsQuery.isLoading,
    projectsLoading: projQuery.isLoading,
    reloadWorkspaces: () => wsQuery.refetch(),
    reloadProjects: () => projQuery.refetch(),
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspaceCtx() {
  const ctx = React.useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspaceCtx must be used inside WorkspaceProvider');
  return ctx;
}
