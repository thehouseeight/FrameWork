import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  ItemCategory,
  ItemStatus,
  OperationalSystem,
  OrgEntity,
  SystemId,
  SystemItem,
} from '../types/operations';
import {
  filterSystemItems,
  getDistinctSystemOwnerRoles,
  getSystemBreakdown,
} from '../utils/operations';

interface SystemsWorkspaceViewProps {
  systems: OperationalSystem[];
  entities: OrgEntity[];
  items: SystemItem[];
  activeSystemId: SystemId;
  onSelectSystem: (id: SystemId) => void;
  onAddItem: (systemId: SystemId, defaultCategory: ItemCategory) => void;
  onEditItem: (item: SystemItem) => void;
  onDeleteItem: (id: string) => void;
  onCycleItemStatus: (item: SystemItem) => void;
  onNavigateOrg: () => void;
}

const CATEGORY_TABS: { id: ItemCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Pillars' },
  { id: 'strategy', label: 'Strategies' },
  { id: 'process', label: 'Processes' },
  { id: 'responsibility', label: 'Responsibilities' },
  { id: 'software', label: 'Software' },
];

const CATEGORY_LABEL: Record<ItemCategory, string> = {
  strategy: 'Strategy',
  process: 'Process',
  responsibility: 'Responsibility',
  software: 'Software',
};

const STATUS_DISPLAY: Record<ItemStatus, { label: string; textClass: string }> = {
  active: { label: 'Active', textClass: 'text-emerald-700 dark:text-emerald-400' },
  review: { label: 'In Review', textClass: 'text-amber-700 dark:text-amber-400' },
  draft: { label: 'Draft', textClass: 'text-slate-600 dark:text-slate-400' },
};

export function SystemsWorkspaceView({
  systems,
  entities,
  items,
  activeSystemId,
  onSelectSystem,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onCycleItemStatus,
  onNavigateOrg,
}: SystemsWorkspaceViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');
  const [ownerRoleFilter, setOwnerRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeSystem = systems.find((s) => s.id === activeSystemId) ?? systems[0];

  const ownerRoles = useMemo(
    () => getDistinctSystemOwnerRoles(items, activeSystem.id),
    [items, activeSystem.id]
  );

  useEffect(() => {
    if (ownerRoleFilter !== 'all' && !ownerRoles.includes(ownerRoleFilter)) {
      setOwnerRoleFilter('all');
    }
  }, [ownerRoles, ownerRoleFilter]);

  const breakdown = useMemo(
    () => getSystemBreakdown(activeSystem.id, items, entities),
    [activeSystem.id, items, entities]
  );

  const visibleItems = useMemo(
    () =>
      filterSystemItems(items, activeSystem.id, categoryFilter, searchQuery, {
        status: statusFilter,
        ownerRole: ownerRoleFilter,
      }),
    [items, activeSystem.id, categoryFilter, searchQuery, statusFilter, ownerRoleFilter]
  );

  const hasActiveFilters =
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    ownerRoleFilter !== 'all' ||
    searchQuery.trim() !== '';

  const clearAllFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setOwnerRoleFilter('all');
    setSearchQuery('');
  };

  const defaultAddCategory: ItemCategory =
    categoryFilter === 'all' ? 'process' : categoryFilter;

  return (
    <div className="space-y-6">
      {/* System Switcher Bar for Tablet/Mobile convenience */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
        {systems.map((sys) => (
          <button
            key={sys.id}
            type="button"
            onClick={() => onSelectSystem(sys.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
              sys.id === activeSystem.id
                ? 'bg-blue-700 border-blue-700 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {sys.number}. {sys.shortName}
          </button>
        ))}
      </div>

      {/* System Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              System {activeSystem.number} · Lead: {activeSystem.leadCompany}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              {activeSystem.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeSystem.purpose}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAddItem(activeSystem.id, defaultAddCategory)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add System Record</span>
          </button>
        </div>

        {/* 4 Operational Pillars Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {breakdown.byCategory.strategy}
            </div>
            <div className="text-slate-500 dark:text-slate-400">Strategies</div>
          </div>
          <div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {breakdown.byCategory.process}
            </div>
            <div className="text-slate-500 dark:text-slate-400">Processes</div>
          </div>
          <div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {breakdown.byCategory.responsibility}
            </div>
            <div className="text-slate-500 dark:text-slate-400">Responsibilities</div>
          </div>
          <div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {breakdown.byCategory.software}
            </div>
            <div className="text-slate-500 dark:text-slate-400">Software Tools</div>
          </div>
        </div>

        {/* Linked Companies & Projects */}
        {breakdown.linkedEntities.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Linked Entities:
            </span>
            {breakdown.linkedEntities.map((ent, idx) => (
              <span key={ent.id} className="inline-flex items-center gap-3">
                <button
                  type="button"
                  onClick={onNavigateOrg}
                  className="hover:text-blue-700 dark:hover:text-blue-400 hover:underline cursor-pointer"
                >
                  {ent.name}
                </button>
                {idx < breakdown.linkedEntities.length - 1 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Filter & Instant Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter by operational pillar"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <label htmlFor="system-item-search" className="sr-only">
                Search records in {activeSystem.name}
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="system-item-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, SOP, role, entity..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="system-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="system-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ItemStatus | 'all')}
                className="px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="review">In Review</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div>
              <label htmlFor="system-owner-filter" className="sr-only">
                Filter by owner role
              </label>
              <select
                id="system-owner-filter"
                value={ownerRoleFilter}
                onChange={(e) => setOwnerRoleFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer max-w-[200px]"
              >
                <option value="all">All owner roles</option>
                {ownerRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              Showing {visibleItems.length} of {breakdown.total} records
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          </div>
        )}
      </div>

      {/* System Records List */}
      {visibleItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No operational records match this filter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {hasActiveFilters
              ? 'Adjust your search, status, or owner role filters, or document a new record under this system.'
              : `Document a new strategy, process, responsibility, or software tool under System ${activeSystem.number} to build out your operational blueprint.`}
          </p>
          <div className="pt-1 flex items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>Clear filters</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddItem(activeSystem.id, defaultAddCategory)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{hasActiveFilters ? 'Add System Record' : 'Add First Record'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
          {visibleItems.map((item) => {
            const statusMeta = STATUS_DISPLAY[item.status];
            return (
              <article
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {CATEGORY_LABEL[item.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.linkedEntityName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Owner: {item.ownerRole}</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onCycleItemStatus(item)}
                      title="Click to cycle status (Active / In Review / Draft)"
                      aria-label={`Change status for ${item.title}, currently ${statusMeta.label}`}
                      className={`font-semibold cursor-pointer hover:underline ${statusMeta.textClass}`}
                    >
                      {statusMeta.label}
                    </button>
                  </div>

                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    aria-label={`Edit "${item.title}"`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete "${item.title}"`}
                    className="inline-flex items-center justify-center p-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
