import { useEffect, useState } from 'react';
import { BlueprintModal } from './components/BlueprintModal';
import { DirectoryView } from './components/DirectoryView';
import { EntityModal } from './components/EntityModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { OrgStructureView } from './components/OrgStructureView';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { SystemItemModal } from './components/SystemItemModal';
import { SystemsWorkspaceView } from './components/SystemsWorkspaceView';
import { EntityDraft, SystemItemDraft, useWorkspaceStore } from './hooks/useWorkspaceStore';
import {
  ItemCategory,
  ItemStatus,
  OrgEntity,
  SystemId,
  SystemItem,
  WorkspaceView,
} from './types/operations';

const STATUS_CYCLE: Record<ItemStatus, ItemStatus> = {
  active: 'review',
  review: 'draft',
  draft: 'active',
};

function WorkspaceApp() {
  const {
    workspace,
    user,
    syncing,
    syncError,
    signInWithGoogle,
    signOutUser,
    pushWorkspaceToCloud,
    addEntity,
    updateEntity,
    deleteEntity,
    addSystemItem,
    updateSystemItem,
    deleteSystemItem,
    resetToSeed,
  } = useWorkspaceStore();

  const [activeView, setActiveView] = useState<WorkspaceView>('overview');
  const [activeSystemId, setActiveSystemId] = useState<SystemId>('sys-1');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('framework.theme.v1') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [entityModalOpen, setEntityModalOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState<OrgEntity | null>(null);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SystemItem | null>(null);
  const [defaultItemCategory, setDefaultItemCategory] = useState<ItemCategory>('process');

  const [blueprintOpen, setBlueprintOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('framework.theme.v1', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const handleOpenSystem = (id: SystemId) => {
    setActiveSystemId(id);
    setActiveView('systems');
  };

  const handleOpenAddEntity = () => {
    setEditingEntity(null);
    setEntityModalOpen(true);
  };

  const handleOpenEditEntity = (entity: OrgEntity) => {
    setEditingEntity(entity);
    setEntityModalOpen(true);
  };

  const handleSaveEntity = async (draft: EntityDraft, existingId?: string) => {
    if (existingId) {
      await updateEntity(existingId, draft);
    } else {
      await addEntity(draft);
    }
  };

  const handleOpenAddItem = (systemId: SystemId, category: ItemCategory) => {
    setActiveSystemId(systemId);
    setDefaultItemCategory(category);
    setEditingItem(null);
    setItemModalOpen(true);
  };

  const handleOpenEditItem = (item: SystemItem) => {
    setEditingItem(item);
    setDefaultItemCategory(item.category);
    setItemModalOpen(true);
  };

  const handleSaveItem = async (draft: SystemItemDraft, existingId?: string) => {
    if (existingId) {
      await updateSystemItem(existingId, draft);
    } else {
      await addSystemItem(draft);
    }
  };

  const handleCycleItemStatus = async (item: SystemItem) => {
    const nextStatus = STATUS_CYCLE[item.status];
    await updateSystemItem(item.id, {
      systemId: item.systemId,
      category: item.category,
      title: item.title,
      description: item.description,
      ownerRole: item.ownerRole,
      linkedEntityName: item.linkedEntityName,
      status: nextStatus,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenBlueprint={() => setBlueprintOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        <Sidebar
          systems={workspace.systems}
          items={workspace.items}
          activeSystemId={activeSystemId}
          onSelectSystem={handleOpenSystem}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          user={user}
          syncing={syncing}
          syncError={syncError}
          onSignIn={() => void signInWithGoogle()}
          onSignOut={() => void signOutUser()}
          onSyncNow={() => void pushWorkspaceToCloud()}
          onResetSeed={resetToSeed}
        />

        <main className="order-1 lg:order-2 flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeView === 'overview' && (
            <OverviewView
              workspace={workspace}
              onOpenSystem={handleOpenSystem}
              onOpenOrgStructure={() => setActiveView('org')}
              onAddEntity={handleOpenAddEntity}
            />
          )}

          {activeView === 'systems' && (
            <SystemsWorkspaceView
              systems={workspace.systems}
              entities={workspace.entities}
              items={workspace.items}
              activeSystemId={activeSystemId}
              onSelectSystem={setActiveSystemId}
              onAddItem={handleOpenAddItem}
              onEditItem={handleOpenEditItem}
              onDeleteItem={(id) => void deleteSystemItem(id)}
              onCycleItemStatus={(item) => void handleCycleItemStatus(item)}
              onNavigateOrg={() => setActiveView('org')}
            />
          )}

          {activeView === 'org' && (
            <OrgStructureView
              entities={workspace.entities}
              systems={workspace.systems}
              onAddEntity={handleOpenAddEntity}
              onEditEntity={handleOpenEditEntity}
              onDeleteEntity={(id) => void deleteEntity(id)}
              onOpenSystem={handleOpenSystem}
            />
          )}

          {activeView === 'directory' && (
            <DirectoryView
              offices={workspace.offices}
              contacts={workspace.contacts}
              entities={workspace.entities}
            />
          )}
        </main>
      </div>

      <EntityModal
        open={entityModalOpen}
        editingEntity={editingEntity}
        systems={workspace.systems}
        onClose={() => setEntityModalOpen(false)}
        onSave={handleSaveEntity}
      />

      <SystemItemModal
        open={itemModalOpen}
        editingItem={editingItem}
        defaultSystemId={activeSystemId}
        defaultCategory={defaultItemCategory}
        systems={workspace.systems}
        entities={workspace.entities}
        onClose={() => setItemModalOpen(false)}
        onSave={handleSaveItem}
      />

      <BlueprintModal
        open={blueprintOpen}
        workspace={workspace}
        onClose={() => setBlueprintOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
