import { useState } from 'react';
import { ArrowUpRight, ChevronRight, Plus } from 'lucide-react';
import {
  EntityCluster,
  OperationalSystem,
  OrgEntity,
  SystemId,
  SystemItem,
  WorkspaceSnapshot,
} from '../types/operations';
import { computeOverviewMetrics, getSystemBreakdown } from '../utils/operations';

interface OverviewViewProps {
  workspace: WorkspaceSnapshot;
  onOpenSystem: (id: SystemId) => void;
  onOpenOrgStructure: () => void;
  onAddEntity: () => void;
}

const CLUSTERS: EntityCluster[] = [
  'Microelectronics & R&D',
  'Labs & Platforms',
  'Ventures & Commerce',
  'Legal & Leadership',
];

export function OverviewView({
  workspace,
  onOpenSystem,
  onOpenOrgStructure,
  onAddEntity,
}: OverviewViewProps) {
  const metrics = computeOverviewMetrics(workspace);
  const [selectedEntityId, setSelectedEntityId] = useState<string>(
    workspace.entities[1]?.id ?? workspace.entities[0]?.id ?? ''
  );

  const selectedEntity: OrgEntity | undefined =
    workspace.entities.find((e) => e.id === selectedEntityId) ?? workspace.entities[0];

  const groupedByCluster = CLUSTERS.map((cluster) => ({
    cluster,
    entities: workspace.entities.filter((e) => e.cluster === cluster),
  }));

  return (
    <div className="space-y-8">
      {/* Editorial Intro + Primary Workspace Action */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Operations Framework · {workspace.principalName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Master your business as a system.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            FrameWork turns complex operations into visual maps, focused frameworks, and custom
            systems across 8 core operational pillars—giving executives and AI workflows a
            bird&apos;s-eye view of every company, laboratory, platform, and project.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onAddEntity}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Company / Project</span>
          </button>
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section
        aria-label="Operational Summary Metrics"
        className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800"
      >
        <div className="p-5">
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.systemCount}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Core Operational Systems
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-500 tabular-nums">
            {metrics.systemsWithFullPillars} / 8 fully documented
          </div>
        </div>

        <div className="p-5">
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.entityCount}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Companies, Labs &amp; Projects
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-500 tabular-nums">
            Across 4 operational clusters
          </div>
        </div>

        <div className="p-5">
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.domainCount}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Active Web Domains
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-500 tabular-nums">
            {metrics.totalItems} documented system records
          </div>
        </div>

        <div className="p-5">
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.officeCount}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Global Operational Hubs
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-500">
            US · EU · Bosnia &amp; Herzegovina
          </div>
        </div>
      </section>

      {/* Interactive Bird's-Eye Visual Operations Map + Inspector */}
      <section aria-labelledby="visual-map-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="visual-map-heading"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Visual Operations Map
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select any entity node to inspect its parent group, operational mandate, domains, and
              linked systems.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOrgStructure}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Open full Org Structure</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive Architecture Map */}
          <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            {/* Root Principal Header Node */}
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Group Holding &amp; Executive Oversight
                </div>
                <div className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {workspace.principalName} · Art Electronics Labs Inc. &amp; Group
                </div>
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {metrics.categoryCounts.strategy}S · {metrics.categoryCounts.process}P ·{' '}
                {metrics.categoryCounts.responsibility}R · {metrics.categoryCounts.software}SW
              </div>
            </div>

            {/* Clean Architectural SVG Connector */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 28"
              className="hidden md:block w-full h-7 text-slate-300 dark:text-slate-700"
              fill="none"
            >
              <path
                d="M300 0 V14 M150 14 H450 M150 14 V28 M450 14 V28"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="300" cy="14" r="3" fill="currentColor" />
            </svg>

            {/* 4 Cluster Columns Separated by Subtle Surface Contrast */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedByCluster.map(({ cluster, entities }) => (
                <div
                  key={cluster}
                  className="bg-slate-50 dark:bg-slate-950/60 rounded-md p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {cluster}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {entities.length}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {entities.map((ent) => {
                      const isSelected = selectedEntity?.id === ent.id;
                      return (
                        <button
                          key={ent.id}
                          type="button"
                          onClick={() => setSelectedEntityId(ent.id)}
                          aria-pressed={isSelected}
                          className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-blue-700 dark:bg-blue-600 border-blue-700 dark:border-blue-500 text-white'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                          }`}
                        >
                          <span className="font-medium truncate">{ent.name}</span>
                          <span
                            className={`text-[11px] shrink-0 ${
                              isSelected
                                ? 'text-blue-100'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {ent.kind}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Node Inspector */}
          <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            {selectedEntity ? (
              <>
                <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedEntity.kind} · {selectedEntity.cluster}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedEntity.name}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Parent: {selectedEntity.parentGroup}
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedEntity.roleSummary}
                </p>

                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">
                    Primary Hub
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {selectedEntity.locationHub}
                  </div>
                </div>

                {(selectedEntity.domain || (selectedEntity.extraDomains?.length ?? 0) > 0) && (
                  <div className="space-y-1.5 text-xs">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">
                      Connected Domains
                    </div>
                    <div className="flex flex-col gap-1">
                      {[selectedEntity.domain, ...(selectedEntity.extraDomains ?? [])]
                        .filter(Boolean)
                        .map((url) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-blue-700 dark:text-blue-400 hover:underline truncate"
                          >
                            <span className="truncate">{url}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Linked Operational Systems
                  </div>
                  <div className="space-y-1">
                    {selectedEntity.systemIds.map((sysId) => {
                      const sys = workspace.systems.find((s) => s.id === sysId);
                      if (!sys) return null;
                      return (
                        <button
                          key={sys.id}
                          type="button"
                          onClick={() => onOpenSystem(sys.id)}
                          className="w-full text-left px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="truncate">
                            <span className="font-mono text-slate-400 mr-1.5">{sys.number}.</span>
                            {sys.shortName}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">Select an entity on the map to inspect it.</p>
            )}
          </div>
        </div>
      </section>

      {/* 8 Core Operational Systems Matrix */}
      <section aria-labelledby="systems-matrix-heading" className="space-y-4">
        <div>
          <h2
            id="systems-matrix-heading"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            8 Core Operational Systems
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any system to document strategies, processes, responsibilities, and software tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {workspace.systems.map((sys: OperationalSystem) => {
            const breakdown = getSystemBreakdown(sys.id, workspace.items, workspace.entities);
            return (
              <button
                key={sys.id}
                type="button"
                onClick={() => onOpenSystem(sys.id)}
                className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-600 dark:hover:border-blue-500 rounded-lg p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">System {sys.number}</span>
                    <span className="truncate max-w-[140px]">{sys.leadCompany}</span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {sys.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {sys.purpose}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {breakdown.byCategory.strategy}S · {breakdown.byCategory.process}P ·{' '}
                    {breakdown.byCategory.responsibility}R · {breakdown.byCategory.software}SW
                  </span>
                  <span className="font-medium text-blue-700 dark:text-blue-400">
                    {breakdown.linkedEntities.length} entities
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
