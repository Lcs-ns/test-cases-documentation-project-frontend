import { Menu, LogOut, User as UserIcon, Settings as SettingsIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/Dropdown';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';

export function Topbar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { user, logout } = useAuth();
  const { activeProject, activeWorkspace } = useWorkspaceCtx();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-bg/80 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={onOpenSidebar}
        className="rounded-md p-1.5 text-text-secondary hover:bg-white/[0.04] hover:text-text-primary lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden flex-1 items-center gap-2 text-xs text-text-muted sm:flex">
        {activeWorkspace && (
          <>
            <span className="font-mono uppercase tracking-[0.08em]">{activeWorkspace.name}</span>
            {activeProject && (
              <>
                <span className="text-text-dim">/</span>
                <Badge tone="accent">{activeProject.key}</Badge>
                <span className="font-medium text-text-secondary">{activeProject.name}</span>
              </>
            )}
          </>
        )}
      </div>
      <div className="flex-1 sm:hidden" />

      {user && (
        <Dropdown
          trigger={
            <div className="flex items-center gap-2 rounded-lg border border-transparent px-1.5 py-1 hover:border-border hover:bg-white/[0.03]">
              <Avatar name={user.name} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="text-xs font-medium text-text-primary">{user.name}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted">
                  {user.role}
                </p>
              </div>
            </div>
          }
        >
          <div className="w-[220px] py-1">
            <div className="px-3 py-2.5">
              <p className="text-xs font-medium text-text-primary">{user.name}</p>
              <p className="truncate text-[11px] text-text-muted">{user.email}</p>
            </div>
            <DropdownSeparator />
            <DropdownLabel>Account</DropdownLabel>
            <DropdownItem onClick={() => navigate('/settings')}>
              <UserIcon className="h-3.5 w-3.5" />
              Profile
            </DropdownItem>
            <DropdownItem onClick={() => navigate('/settings')}>
              <SettingsIcon className="h-3.5 w-3.5" />
              Settings
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              destructive
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </DropdownItem>
          </div>
        </Dropdown>
      )}
    </header>
  );
}
