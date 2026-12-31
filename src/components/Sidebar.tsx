import { User } from 'firebase/auth';
import { Cloud, LogIn, LogOut, Moon, RotateCcw, Sun } from 'lucide-react';
import { OperationalSystem, SystemId, SystemItem } from '../types/operations';

interface SidebarProps {
  systems: OperationalSystem[];
  items: SystemItem[];
  activeSystemId: SystemId;
  onSelectSystem: (id: SystemId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: User | null;
  syncing: boolean;
  syncError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onResetSeed: () => void;
}

export function Sidebar({
  systems,
  items,
  activeSystemId,
  onSelectSystem,
  theme,
  onToggleTheme,
  user,
  syncing,
  syncError,
  onSignIn,
  onSignOut,
  onSyncNow,
  onResetSeed,
}: SidebarProps) {
  return (
    <aside
      aria-label="Operational Systems"
      className="order-2 lg:order-1 w-full lg:w-[264px] shrink-0 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between"
    >
      <div className="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
            8 Core Operational Systems
          </h2>
        </div>

        <nav aria-label="8 Operational Systems" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
          {systems.map((sys) => {
            const count = items.filter((i) => i.systemId === sys.id).length;
            const isSelected = activeSystemId === sys.id;
            return (
              <button
                key={sys.id}
                type="button"
                onClick={() => onSelectSystem(sys.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="truncate">
                  <span className="font-mono text-slate-400 dark:text-slate-500 mr-1.5 tabular-nums">
                    {sys.number}.
                  </span>
                  {sys.shortName}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 lg:p-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Appearance</span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {user ? (
            <>
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate" title={user.email ?? undefined}>
                Cloud: {user.email}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSyncNow}
                  disabled={syncing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{syncing ? 'Syncing...' : 'Sync Cloud'}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="Sign out of cloud sync"
                  className="inline-flex items-center justify-center p-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign in to sync cloud</span>
            </button>
          )}

          {syncError && (
            <p className="text-[11px] text-red-600 dark:text-red-400" role="alert">
              {syncError}
            </p>
          )}

          <button
            type="button"
            onClick={onResetSeed}
            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restore default framework</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
