import { WorkspaceView } from '../types/operations';

interface HeaderProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onOpenBlueprint: () => void;
}

const NAV_ITEMS: { id: WorkspaceView; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'systems', label: 'Systems Map' },
  { id: 'org', label: 'Org Structure' },
  { id: 'directory', label: 'Directory' },
];

export function Header({ activeView, onSelectView, onOpenBlueprint }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      {/* Desktop: strict 1-row 3-zone Top Bar; Mobile: compact top row + non-clipping 4-tab row */}
      <div className="h-12 md:h-14 max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-4 md:gap-8">
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('overview');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 rounded-sm"
        >
          FrameWork
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 ${
                  isActive
                    ? 'border-blue-700 dark:border-blue-400 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenBlueprint}
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            Export Blueprint
          </button>
        </div>
      </div>

      {/* Mobile navigation strip: fits cleanly within 390px with zero clipping (total sticky height 88px < 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden h-10 px-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-1.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-blue-700 dark:border-blue-400 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
