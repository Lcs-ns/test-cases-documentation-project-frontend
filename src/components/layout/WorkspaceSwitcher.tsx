import { Check, ChevronsUpDown, FolderKanban, Plus, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/Dropdown';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';

export function WorkspaceSwitcher() {
  const { workspaces, projects, activeWorkspace, activeProject, setActiveWorkspace, setActiveProject } =
    useWorkspaceCtx();
  const navigate = useNavigate();

  const trigger = (
    <div className="group flex w-full items-center gap-3 rounded-lg border border-border bg-surface-2 px-3 py-2 transition-colors hover:border-border-strong">
      <div className="grid h-8 w-8 place-items-center rounded-md bg-accent/15 text-accent">
        <Building2 className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted">Workspace</p>
        <p className="truncate text-xs font-semibold text-text-primary">
          {activeWorkspace?.name ?? 'Pick a workspace'}
        </p>
        {activeProject && (
          <p className="truncate text-[10px] text-text-secondary">
            <span className="font-mono text-accent">{activeProject.key}</span> · {activeProject.name}
          </p>
        )}
      </div>
      <ChevronsUpDown className="h-3.5 w-3.5 text-text-muted" />
    </div>
  );

  return (
    <Dropdown trigger={trigger} align="left" className="w-full">
      <div className="w-[260px] py-1">
        <DropdownLabel>Workspaces</DropdownLabel>
        {workspaces.length === 0 ? (
          <div className="px-3 py-2 text-xs text-text-muted">No workspaces yet</div>
        ) : (
          workspaces.map((w) => (
            <DropdownItem key={w.id} onClick={() => setActiveWorkspace(w.id)}>
              <Building2 className="h-3.5 w-3.5" />
              <span className="flex-1 truncate">{w.name}</span>
              {activeWorkspace?.id === w.id && <Check className="h-3.5 w-3.5 text-accent" />}
            </DropdownItem>
          ))
        )}
        <DropdownSeparator />
        <DropdownItem onClick={() => navigate('/workspaces')}>
          <Plus className="h-3.5 w-3.5" />
          New workspace
        </DropdownItem>
        <DropdownSeparator />
        <DropdownLabel>Projects</DropdownLabel>
        {projects.length === 0 ? (
          <div className="px-3 py-2 text-xs text-text-muted">No projects yet</div>
        ) : (
          projects.map((p) => (
            <DropdownItem key={p.id} onClick={() => setActiveProject(p.id)}>
              <FolderKanban className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] text-accent">{p.key}</span>
              <span className="flex-1 truncate">{p.name}</span>
              {activeProject?.id === p.id && <Check className="h-3.5 w-3.5 text-accent" />}
            </DropdownItem>
          ))
        )}
        <DropdownSeparator />
        <DropdownItem onClick={() => navigate('/projects')}>
          <Plus className="h-3.5 w-3.5" />
          New project
        </DropdownItem>
      </div>
    </Dropdown>
  );
}
