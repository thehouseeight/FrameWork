import { useMemo, useState } from 'react';
import { ArrowUpRight, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  EntityCluster,
  OperationalSystem,
  OrgEntity,
  SystemId,
} from '../types/operations';
import { filterEntities } from '../utils/operations';

interface OrgStructureViewProps {
  entities: OrgEntity[];
  systems: OperationalSystem[];
  onAddEntity: () => void;
  onEditEntity: (entity: OrgEntity) => void;
  onDeleteEntity: (id: string) => void;
  onOpenSystem: (id: SystemId) => void;
}

const CLUSTERS: (EntityCluster | 'All')[] = [
  'All',
  'Microelectronics & R&D',
  'Labs & Platforms',
  'Ventures & Commerce',
  'Legal & Leadership',
];

export function OrgStructureView({
  entities,
  systems,
  onAddEntity,
  onEditEntity,
  onDeleteEntity,
  onOpenSystem,
}: OrgStructureViewProps) {
  const [clusterFilter, setClusterFilter] = useState<EntityCluster | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'hierarchy' | 'table'>('hierarchy');

  const filtered = useMemo(
    () =>
      filterEntities(entities, {
        cluster: clusterFilter,
        query: searchQuery,
      }),
    [entities, clusterFilter, searchQuery]
  );

  const groupedByParent = useMemo(() => {
    const map = new Map<string, OrgEntity[]>();
    for (const ent of filtered) {
      const list = map.get(ent.parentGroup) ?? [];
      list.push(ent);
      map.set(ent.parentGroup, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Organizational Architecture
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            Companies, Laboratories &amp; Projects
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Hierarchical mapping of parent companies, specialized microelectronics R&amp;D labs,
            digital platforms, and commercial ventures across all operational systems.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddEntity}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Company / Project</span>
        </button>
      </section>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter by operational cluster"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
        >
          {CLUSTERS.map((cluster) => {
            const active = clusterFilter === cluster;
            return (
              <button
                key={cluster}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setClusterFilter(cluster)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {cluster}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="org-search" className="sr-only">
              Search companies, projects, domains, or locations
            </label>
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="org-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, domain, city..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div
            role="group"
            aria-label="View layout"
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setViewMode('hierarchy')}
              aria-pressed={viewMode === 'hierarchy'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                viewMode === 'hierarchy'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Hierarchy Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Registry Table
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No companies or projects match your filter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clear your search or add a new company, laboratory, platform, or project to this
            cluster.
          </p>
          <button
            type="button"
            onClick={onAddEntity}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Company / Project</span>
          </button>
        </div>
      ) : viewMode === 'hierarchy' ? (
        <div className="space-y-6">
          {groupedByParent.map(([parentGroup, groupEntities]) => (
            <section
              key={parentGroup}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">
                    Parent Group
                  </span>
                  <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {parentGroup}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {groupEntities.length} {groupEntities.length === 1 ? 'entity' : 'entities'}
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {groupEntities.map((ent) => {
                  const allDomains = [ent.domain, ...(ent.extraDomains ?? [])].filter(Boolean);
                  return (
                    <div
                      key={ent.id}
                      className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="space-y-2 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {ent.kind}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{ent.cluster}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ent.locationHub}</span>
                        </div>

                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                          {ent.name}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ent.roleSummary}
                        </p>

                        {allDomains.length > 0 && (
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                            {allDomains.map((url) => (
                              <a
                                key={url}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-xs text-blue-700 dark:text-blue-400 hover:underline"
                              >
                                <span>{url}</span>
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        )}

                        {ent.systemIds.length > 0 && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              Systems:
                            </span>
                            {ent.systemIds.map((sysId, idx) => {
                              const sys = systems.find((s) => s.id === sysId);
                              if (!sys) return null;
                              return (
                                <span key={sysId} className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onOpenSystem(sysId)}
                                    className="hover:text-blue-700 dark:hover:text-blue-400 hover:underline cursor-pointer tabular-nums"
                                  >
                                    {sys.number}. {sys.shortName}
                                  </button>
                                  {idx < ent.systemIds.length - 1 && (
                                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                                      /
                                    </span>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditEntity(ent)}
                          aria-label={`Edit "${ent.name}"`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntity(ent.id)}
                          aria-label={`Delete "${ent.name}"`}
                          className="inline-flex items-center justify-center p-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                <th className="py-3 px-4 whitespace-nowrap">Entity / Project</th>
                <th className="py-3 px-4 whitespace-nowrap">Parent Group</th>
                <th className="py-3 px-4 whitespace-nowrap">Type</th>
                <th className="py-3 px-4 whitespace-nowrap">Primary Domain</th>
                <th className="py-3 px-4 whitespace-nowrap">Hub Location</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Systems</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((ent) => (
                <tr
                  key={ent.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {ent.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {ent.parentGroup}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{ent.kind}</td>
                  <td className="py-3 px-4 font-mono">
                    {ent.domain ? (
                      <a
                        href={ent.domain}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        {ent.domain}
                      </a>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {ent.locationHub}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {ent.systemIds.length}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEditEntity(ent)}
                      aria-label={`Edit "${ent.name}"`}
                      className="text-blue-700 dark:text-blue-400 hover:underline mr-3 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntity(ent.id)}
                      aria-label={`Delete "${ent.name}"`}
                      className="text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
