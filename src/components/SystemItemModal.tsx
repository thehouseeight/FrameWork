import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ItemCategory,
  ItemStatus,
  OperationalSystem,
  OrgEntity,
  SystemId,
  SystemItem,
} from '../types/operations';
import { SystemItemDraft } from '../hooks/useWorkspaceStore';
import { validateSystemItemInput } from '../utils/operations';

interface SystemItemModalProps {
  open: boolean;
  editingItem: SystemItem | null;
  defaultSystemId: SystemId;
  defaultCategory: ItemCategory;
  systems: OperationalSystem[];
  entities: OrgEntity[];
  onClose: () => void;
  onSave: (draft: SystemItemDraft, existingId?: string) => Promise<void> | void;
}

const CATEGORIES: { id: ItemCategory; label: string }[] = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'process', label: 'Process' },
  { id: 'responsibility', label: 'Responsibility' },
  { id: 'software', label: 'Software' },
];

const STATUSES: { id: ItemStatus; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'review', label: 'In Review' },
  { id: 'draft', label: 'Draft' },
];

export function SystemItemModal({
  open,
  editingItem,
  defaultSystemId,
  defaultCategory,
  systems,
  entities,
  onClose,
  onSave,
}: SystemItemModalProps) {
  const [systemId, setSystemId] = useState<SystemId>(defaultSystemId);
  const [category, setCategory] = useState<ItemCategory>(defaultCategory);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownerRole, setOwnerRole] = useState('');
  const [linkedEntityName, setLinkedEntityName] = useState('Art Electronics Labs Inc.');
  const [status, setStatus] = useState<ItemStatus>('active');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setSystemId(editingItem.systemId);
      setCategory(editingItem.category);
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setOwnerRole(editingItem.ownerRole);
      setLinkedEntityName(editingItem.linkedEntityName);
      setStatus(editingItem.status);
    } else {
      setSystemId(defaultSystemId);
      setCategory(defaultCategory);
      setTitle('');
      setDescription('');
      setOwnerRole('');
      setLinkedEntityName(entities[0]?.name ?? 'Art Electronics Labs Inc.');
      setStatus('active');
    }
    setErrors({});
  }, [open, editingItem, defaultSystemId, defaultCategory, entities]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const draft: SystemItemDraft = {
      systemId,
      category,
      title,
      description,
      ownerRole,
      linkedEntityName,
      status,
    };
    const check = validateSystemItemInput(draft);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    await onSave(draft, editingItem?.id);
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
        aria-labelledby="item-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="item-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingItem ? 'Edit Operational Record' : 'Add Operational Record'}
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
              <label htmlFor="item-sys" className="font-semibold text-slate-700 dark:text-slate-300">
                Operational System
              </label>
              <select
                id="item-sys"
                value={systemId}
                onChange={(e) => setSystemId(e.target.value as SystemId)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {systems.map((sys) => (
                  <option key={sys.id} value={sys.id}>
                    {sys.number}. {sys.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="item-cat" className="font-semibold text-slate-700 dark:text-slate-300">
                Pillar Category
              </label>
              <select
                id="item-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="item-title" className="font-semibold text-slate-700 dark:text-slate-300">
              Record Title
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cleanroom Wafer Inspection Protocol"
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            {errors.title && <p className="text-red-600 dark:text-red-400">{errors.title}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="item-desc" className="font-semibold text-slate-700 dark:text-slate-300">
              Operational Specification
            </label>
            <textarea
              id="item-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Document the exact procedure, strategic rule, role accountability, or software function..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            {errors.description && (
              <p className="text-red-600 dark:text-red-400">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label htmlFor="item-owner" className="font-semibold text-slate-700 dark:text-slate-300">
                Responsible Role
              </label>
              <input
                id="item-owner"
                type="text"
                value={ownerRole}
                onChange={(e) => setOwnerRole(e.target.value)}
                placeholder="e.g. Lead Engineer"
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              {errors.ownerRole && (
                <p className="text-red-600 dark:text-red-400">{errors.ownerRole}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="item-entity" className="font-semibold text-slate-700 dark:text-slate-300">
                Linked Company / Project
              </label>
              <input
                id="item-entity"
                list="entity-suggestions"
                value={linkedEntityName}
                onChange={(e) => setLinkedEntityName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <datalist id="entity-suggestions">
                {entities.map((ent) => (
                  <option key={ent.id} value={ent.name} />
                ))}
              </datalist>
              {errors.linkedEntityName && (
                <p className="text-red-600 dark:text-red-400">{errors.linkedEntityName}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="item-status" className="font-semibold text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                id="item-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ItemStatus)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
              {editingItem ? 'Save Changes' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
