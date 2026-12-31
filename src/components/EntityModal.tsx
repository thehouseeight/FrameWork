import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  EntityCluster,
  EntityKind,
  OperationalSystem,
  OrgEntity,
  SystemId,
} from '../types/operations';
import { EntityDraft } from '../hooks/useWorkspaceStore';
import { validateEntityInput } from '../utils/operations';

interface EntityModalProps {
  open: boolean;
  editingEntity: OrgEntity | null;
  systems: OperationalSystem[];
  onClose: () => void;
  onSave: (draft: EntityDraft, existingId?: string) => Promise<void> | void;
}

const KINDS: EntityKind[] = ['Company', 'Laboratory', 'Platform', 'Project', 'Holding'];
const CLUSTERS: EntityCluster[] = [
  'Microelectronics & R&D',
  'Labs & Platforms',
  'Ventures & Commerce',
  'Legal & Leadership',
];

export function EntityModal({
  open,
  editingEntity,
  systems,
  onClose,
  onSave,
}: EntityModalProps) {
  const [name, setName] = useState('');
  const [parentGroup, setParentGroup] = useState('Art Electronics Labs Inc.');
  const [kind, setKind] = useState<EntityKind>('Project');
  const [cluster, setCluster] = useState<EntityCluster>('Microelectronics & R&D');
  const [roleSummary, setRoleSummary] = useState('');
  const [domain, setDomain] = useState('');
  const [locationHub, setLocationHub] = useState('Washington DC, United States');
  const [systemIds, setSystemIds] = useState<SystemId[]>(['sys-1']);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingEntity) {
      setName(editingEntity.name);
      setParentGroup(editingEntity.parentGroup);
      setKind(editingEntity.kind);
      setCluster(editingEntity.cluster);
      setRoleSummary(editingEntity.roleSummary);
      setDomain(editingEntity.domain);
      setLocationHub(editingEntity.locationHub);
      setSystemIds(editingEntity.systemIds);
    } else {
      setName('');
      setParentGroup('Art Electronics Labs Inc.');
      setKind('Project');
      setCluster('Microelectronics & R&D');
      setRoleSummary('');
      setDomain('');
      setLocationHub('Washington DC, United States');
      setSystemIds(['sys-1', 'sys-2']);
    }
    setErrors({});
  }, [open, editingEntity]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleSystem = (id: SystemId) => {
    setSystemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 8)
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const draft: EntityDraft = {
      name,
      parentGroup,
      kind,
      cluster,
      roleSummary,
      domain,
      locationHub,
      systemIds,
    };
    const check = validateEntityInput(draft);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    await onSave(draft, editingEntity?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="entity-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="entity-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingEntity ? 'Edit Company / Project' : 'Add Company or Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ent-name" className="font-semibold text-slate-700 dark:text-slate-300">
                Entity or Project Name
              </label>
              <input
                id="ent-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Microelectronics Wafer Fab"
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              {errors.name && <p className="text-red-600 dark:text-red-400">{errors.name}</p>}
            </div>

            <div className="space-y-1">
              <label htmlFor="ent-parent" className="font-semibold text-slate-700 dark:text-slate-300">
                Parent Company / Group
              </label>
              <input
                id="ent-parent"
                type="text"
                value={parentGroup}
                onChange={(e) => setParentGroup(e.target.value)}
                placeholder="e.g. Art Electronics Labs Inc."
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              {errors.parentGroup && (
                <p className="text-red-600 dark:text-red-400">{errors.parentGroup}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ent-kind" className="font-semibold text-slate-700 dark:text-slate-300">
                Entity Type
              </label>
              <select
                id="ent-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as EntityKind)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="ent-cluster" className="font-semibold text-slate-700 dark:text-slate-300">
                Operational Cluster
              </label>
              <select
                id="ent-cluster"
                value={cluster}
                onChange={(e) => setCluster(e.target.value as EntityCluster)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {CLUSTERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ent-domain" className="font-semibold text-slate-700 dark:text-slate-300">
                Primary Web Domain
              </label>
              <input
                id="ent-domain"
                type="url"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="https://example.com/"
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono"
              />
              {errors.domain && <p className="text-red-600 dark:text-red-400">{errors.domain}</p>}
            </div>

            <div className="space-y-1">
              <label htmlFor="ent-hub" className="font-semibold text-slate-700 dark:text-slate-300">
                Regional Hub Location
              </label>
              <input
                id="ent-hub"
                type="text"
                value={locationHub}
                onChange={(e) => setLocationHub(e.target.value)}
                placeholder="e.g. Sarajevo / Berlin"
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              {errors.locationHub && (
                <p className="text-red-600 dark:text-red-400">{errors.locationHub}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="ent-summary" className="font-semibold text-slate-700 dark:text-slate-300">
              Operational Mandate &amp; Scope
            </label>
            <textarea
              id="ent-summary"
              rows={3}
              value={roleSummary}
              onChange={(e) => setRoleSummary(e.target.value)}
              placeholder="Describe how this company or project operates within the group..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            {errors.roleSummary && (
              <p className="text-red-600 dark:text-red-400">{errors.roleSummary}</p>
            )}
          </div>

          <fieldset className="space-y-2">
            <legend className="font-semibold text-slate-700 dark:text-slate-300">
              Linked Operational Systems
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {systems.map((sys) => {
                const checked = systemIds.includes(sys.id);
                return (
                  <label
                    key={sys.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSystem(sys.id)}
                      className="rounded border-slate-300"
                    />
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      {sys.number}. {sys.shortName}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold rounded-md bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              {editingEntity ? 'Save Changes' : 'Save Entity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
