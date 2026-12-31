import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SEED_WORKSPACE } from '../data/seedOperations';
import {
  EntityCluster,
  EntityKind,
  ItemCategory,
  ItemStatus,
  OrgEntity,
  SystemId,
  SystemItem,
  WorkspaceSnapshot,
} from '../types/operations';
import { isValidFirestoreDocId } from '../utils/operations';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

const STORAGE_KEY = 'framework.workspace.v1';

function loadLocalWorkspace(): WorkspaceSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_WORKSPACE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
    if (!Array.isArray(parsed.entities) || !Array.isArray(parsed.items)) {
      return SEED_WORKSPACE;
    }
    return {
      ...SEED_WORKSPACE,
      workspaceTitle: parsed.workspaceTitle || SEED_WORKSPACE.workspaceTitle,
      principalName: parsed.principalName || SEED_WORKSPACE.principalName,
      entities: parsed.entities,
      items: parsed.items,
    };
  } catch {
    return SEED_WORKSPACE;
  }
}

function saveLocalWorkspace(snapshot: WorkspaceSnapshot): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        workspaceTitle: snapshot.workspaceTitle,
        principalName: snapshot.principalName,
        entities: snapshot.entities,
        items: snapshot.items,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function toIsoTimestamp(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  const candidate = `${prefix}-${ts}-${rand}`;
  return isValidFirestoreDocId(candidate) ? candidate : `${prefix}-${ts}`;
}

export interface EntityDraft {
  name: string;
  parentGroup: string;
  kind: EntityKind;
  cluster: EntityCluster;
  roleSummary: string;
  domain: string;
  locationHub: string;
  systemIds: SystemId[];
}

export interface SystemItemDraft {
  systemId: SystemId;
  category: ItemCategory;
  title: string;
  description: string;
  ownerRole: string;
  linkedEntityName: string;
  status: ItemStatus;
}

export function useWorkspaceStore() {
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot>(() => loadLocalWorkspace());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    saveLocalWorkspace(workspace);
  }, [workspace]);

  const loadCloudWorkspace = useCallback(async (uid: string) => {
    setSyncing(true);
    setSyncError(null);
    const wsPath = `workspaces/${uid}`;
    try {
      const wsRef = doc(db, 'workspaces', uid);
      const wsSnap = await getDoc(wsRef);
      if (!wsSnap.exists()) {
        setSyncing(false);
        return false;
      }

      const entitiesPath = `workspaces/${uid}/entities`;
      const itemsPath = `workspaces/${uid}/systemItems`;

      const entitiesSnap = await getDocs(
        query(collection(db, entitiesPath), where('ownerId', '==', uid), limit(100))
      );
      const itemsSnap = await getDocs(
        query(collection(db, itemsPath), where('ownerId', '==', uid), limit(100))
      );

      const wsData = wsSnap.data();
      const cloudEntities: OrgEntity[] = entitiesSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          parentGroup: String(data.parentGroup ?? ''),
          kind: data.kind as EntityKind,
          cluster: data.cluster as EntityCluster,
          roleSummary: String(data.roleSummary ?? ''),
          domain: String(data.domain ?? ''),
          locationHub: String(data.locationHub ?? ''),
          systemIds: Array.isArray(data.systemIds) ? (data.systemIds as SystemId[]) : [],
          updatedAt: toIsoTimestamp(data.updatedAt),
        };
      });

      const cloudItems: SystemItem[] = itemsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          systemId: data.systemId as SystemId,
          category: data.category as ItemCategory,
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          ownerRole: String(data.ownerRole ?? ''),
          linkedEntityName: String(data.linkedEntityName ?? ''),
          status: data.status as ItemStatus,
          updatedAt: toIsoTimestamp(data.updatedAt),
        };
      });

      setWorkspace((prev) => ({
        ...prev,
        workspaceTitle: String(wsData.title ?? prev.workspaceTitle),
        principalName: String(wsData.principalName ?? prev.principalName),
        entities: cloudEntities.length > 0 ? cloudEntities : prev.entities,
        items: cloudItems.length > 0 ? cloudItems : prev.items,
      }));
      setSyncing(false);
      return true;
    } catch (error) {
      setSyncing(false);
      setSyncError('Unable to load cloud workspace.');
      handleFirestoreError(error, OperationType.GET, wsPath);
    }
  }, []);

  const pushWorkspaceToCloud = useCallback(
    async (uid: string, source: WorkspaceSnapshot) => {
      setSyncing(true);
      setSyncError(null);
      const wsPath = `workspaces/${uid}`;
      try {
        const wsRef = doc(db, 'workspaces', uid);
        await setDoc(wsRef, {
          ownerId: uid,
          title: source.workspaceTitle.slice(0, 140),
          principalName: source.principalName.slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const batch = writeBatch(db);
        for (const ent of source.entities.slice(0, 50)) {
          const docId = isValidFirestoreDocId(ent.id) ? ent.id : makeDocId('ent');
          const ref = doc(db, `workspaces/${uid}/entities`, docId);
          batch.set(ref, {
            ownerId: uid,
            name: ent.name.slice(0, 160),
            parentGroup: ent.parentGroup.slice(0, 160),
            kind: ent.kind,
            cluster: ent.cluster,
            roleSummary: ent.roleSummary.slice(0, 600),
            domain: ent.domain.slice(0, 200),
            locationHub: ent.locationHub.slice(0, 140),
            systemIds: ent.systemIds.slice(0, 8),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        for (const item of source.items.slice(0, 80)) {
          const docId = isValidFirestoreDocId(item.id) ? item.id : makeDocId('item');
          const ref = doc(db, `workspaces/${uid}/systemItems`, docId);
          batch.set(ref, {
            ownerId: uid,
            systemId: item.systemId,
            category: item.category,
            title: item.title.slice(0, 180),
            description: item.description.slice(0, 800),
            ownerRole: item.ownerRole.slice(0, 140),
            linkedEntityName: item.linkedEntityName.slice(0, 160),
            status: item.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        setSyncing(false);
      } catch (error) {
        setSyncing(false);
        setSyncError('Cloud sync failed.');
        handleFirestoreError(error, OperationType.WRITE, wsPath);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        void loadCloudWorkspace(nextUser.uid);
      }
    });
    return unsubscribe;
  }, [loadCloudWorkspace]);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && cred.user.emailVerified) {
        const exists = await loadCloudWorkspace(cred.user.uid);
        if (!exists) {
          await pushWorkspaceToCloud(cred.user.uid, workspace);
        }
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      setSyncError(msg);
    }
  }, [loadCloudWorkspace, pushWorkspaceToCloud, workspace]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const addEntity = useCallback(
    async (draft: EntityDraft) => {
      const id = makeDocId('ent');
      const nowIso = new Date().toISOString();
      const newEntity: OrgEntity = {
        id,
        name: draft.name.trim(),
        parentGroup: draft.parentGroup.trim(),
        kind: draft.kind,
        cluster: draft.cluster,
        roleSummary: draft.roleSummary.trim(),
        domain: draft.domain.trim(),
        locationHub: draft.locationHub.trim(),
        systemIds: draft.systemIds.slice(0, 8),
        updatedAt: nowIso,
      };

      setWorkspace((prev) => ({
        ...prev,
        entities: [newEntity, ...prev.entities],
      }));

      if (user && user.emailVerified) {
        const path = `workspaces/${user.uid}/entities/${id}`;
        try {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            name: newEntity.name.slice(0, 160),
            parentGroup: newEntity.parentGroup.slice(0, 160),
            kind: newEntity.kind,
            cluster: newEntity.cluster,
            roleSummary: newEntity.roleSummary.slice(0, 600),
            domain: newEntity.domain.slice(0, 200),
            locationHub: newEntity.locationHub.slice(0, 140),
            systemIds: newEntity.systemIds,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const updateEntity = useCallback(
    async (id: string, draft: EntityDraft) => {
      const nowIso = new Date().toISOString();
      setWorkspace((prev) => ({
        ...prev,
        entities: prev.entities.map((ent) =>
          ent.id === id
            ? {
                ...ent,
                name: draft.name.trim(),
                parentGroup: draft.parentGroup.trim(),
                kind: draft.kind,
                cluster: draft.cluster,
                roleSummary: draft.roleSummary.trim(),
                domain: draft.domain.trim(),
                locationHub: draft.locationHub.trim(),
                systemIds: draft.systemIds.slice(0, 8),
                updatedAt: nowIso,
              }
            : ent
        ),
      }));

      if (user && user.emailVerified && isValidFirestoreDocId(id)) {
        const path = `workspaces/${user.uid}/entities/${id}`;
        try {
          await updateDoc(doc(db, path), {
            name: draft.name.trim().slice(0, 160),
            parentGroup: draft.parentGroup.trim().slice(0, 160),
            kind: draft.kind,
            cluster: draft.cluster,
            roleSummary: draft.roleSummary.trim().slice(0, 600),
            domain: draft.domain.trim().slice(0, 200),
            locationHub: draft.locationHub.trim().slice(0, 140),
            systemIds: draft.systemIds.slice(0, 8),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  const deleteEntity = useCallback(
    async (id: string) => {
      setWorkspace((prev) => ({
        ...prev,
        entities: prev.entities.filter((e) => e.id !== id),
      }));

      if (user && user.emailVerified && isValidFirestoreDocId(id)) {
        const path = `workspaces/${user.uid}/entities/${id}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  const addSystemItem = useCallback(
    async (draft: SystemItemDraft) => {
      const id = makeDocId('item');
      const nowIso = new Date().toISOString();
      const newItem: SystemItem = {
        id,
        systemId: draft.systemId,
        category: draft.category,
        title: draft.title.trim(),
        description: draft.description.trim(),
        ownerRole: draft.ownerRole.trim(),
        linkedEntityName: draft.linkedEntityName.trim(),
        status: draft.status,
        updatedAt: nowIso,
      };

      setWorkspace((prev) => ({
        ...prev,
        items: [newItem, ...prev.items],
      }));

      if (user && user.emailVerified) {
        const path = `workspaces/${user.uid}/systemItems/${id}`;
        try {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            systemId: newItem.systemId,
            category: newItem.category,
            title: newItem.title.slice(0, 180),
            description: newItem.description.slice(0, 800),
            ownerRole: newItem.ownerRole.slice(0, 140),
            linkedEntityName: newItem.linkedEntityName.slice(0, 160),
            status: newItem.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const updateSystemItem = useCallback(
    async (id: string, draft: SystemItemDraft) => {
      const nowIso = new Date().toISOString();
      setWorkspace((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id
            ? {
                ...item,
                systemId: draft.systemId,
                category: draft.category,
                title: draft.title.trim(),
                description: draft.description.trim(),
                ownerRole: draft.ownerRole.trim(),
                linkedEntityName: draft.linkedEntityName.trim(),
                status: draft.status,
                updatedAt: nowIso,
              }
            : item
        ),
      }));

      if (user && user.emailVerified && isValidFirestoreDocId(id)) {
        const path = `workspaces/${user.uid}/systemItems/${id}`;
        try {
          await updateDoc(doc(db, path), {
            systemId: draft.systemId,
            category: draft.category,
            title: draft.title.trim().slice(0, 180),
            description: draft.description.trim().slice(0, 800),
            ownerRole: draft.ownerRole.trim().slice(0, 140),
            linkedEntityName: draft.linkedEntityName.trim().slice(0, 160),
            status: draft.status,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  const deleteSystemItem = useCallback(
    async (id: string) => {
      setWorkspace((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== id),
      }));

      if (user && user.emailVerified && isValidFirestoreDocId(id)) {
        const path = `workspaces/${user.uid}/systemItems/${id}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  const resetToSeed = useCallback(() => {
    setWorkspace(SEED_WORKSPACE);
  }, []);

  return {
    workspace,
    user,
    authReady,
    syncing,
    syncError,
    signInWithGoogle,
    signOutUser,
    pushWorkspaceToCloud: () =>
      user && user.emailVerified ? pushWorkspaceToCloud(user.uid, workspace) : Promise.resolve(),
    addEntity,
    updateEntity,
    deleteEntity,
    addSystemItem,
    updateSystemItem,
    deleteSystemItem,
    resetToSeed,
  };
}
