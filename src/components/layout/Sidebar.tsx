import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  PlayCircle,
  Tags,
  Layers,
  Building2,
  Settings,
  Bot,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { CruxLogo } from '@/components/ui/CruxLogo';

const NAV = [
  {
    section: 'Overview',
    items: [{ to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    section: 'Library',
    items: [
      { to: '/projects', icon: FolderKanban, label: 'Projects' },
      { to: '/test-suites', icon: Layers, label: 'Test Suites' },
      { to: '/test-cases', icon: ListChecks, label: 'Test Cases' },
      { to: '/tags', icon: Tags, label: 'Tags' },
    ],
  },
  {
    section: 'Execution',
    items: [
      { to: '/test-runs', icon: PlayCircle, label: 'Test Runs' },
      { to: '/automation', icon: Bot, label: 'Automation' },
    ],
  },
  {
    section: 'Org',
    items: [
      { to: '/workspaces', icon: Building2, label: 'Workspaces' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <nav
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col border-r border-border bg-surface transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <CruxLogo size={28} />
            <div>
              <div className="text-sm font-semibold tracking-tight">Crux</div>
              <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-text-muted">
                Internal Quality
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-text-muted hover:bg-white/[0.04] hover:text-text-primary lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 py-3">
          <WorkspaceSwitcher />
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {NAV.map((group) => (
            <div key={group.section} className="mt-3">
              <div className="px-3 pb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-text-muted">
                {group.section}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all',
                          isActive
                            ? 'bg-accent/10 text-text-primary shadow-[inset_2px_0_0_0] shadow-accent'
                            : 'text-text-secondary hover:bg-white/[0.03] hover:text-text-primary',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={cn(
                              'h-4 w-4 transition-colors',
                              isActive ? 'text-accent' : 'text-text-muted group-hover:text-text-secondary',
                            )}
                          />
                          {item.label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border px-5 py-3 font-mono text-[9px] tracking-[0.05em] text-text-muted">
          v1.0 · TEST-CASES
        </div>
      </nav>
    </>
  );
}
