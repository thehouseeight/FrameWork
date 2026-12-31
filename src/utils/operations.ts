import {
  BLUEPRINT_LIMITS,
  EntityCluster,
  EntityKind,
  ItemCategory,
  ItemStatus,
  OperationalSystem,
  OrgEntity,
  SystemId,
  SystemItem,
  WorkspaceSnapshot,
} from '../types/operations';

export interface OverviewMetrics {
  systemCount: number;
  entityCount: number;
  domainCount: number;
  officeCount: number;
  totalItems: number;
  activeItems: number;
  categoryCounts: Record<ItemCategory, number>;
  systemsWithFullPillars: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const VALID_SYSTEM_IDS: ReadonlySet<SystemId> = new Set([
  'sys-1',
  'sys-2',
  'sys-3',
  'sys-4',
  'sys-5',
  'sys-6',
  'sys-7',
  'sys-8',
]);

const VALID_CLUSTERS: ReadonlySet<EntityCluster> = new Set([
  'Microelectronics & R&D',
  'Labs & Platforms',
  'Ventures & Commerce',
  'Legal & Leadership',
]);

const VALID_KINDS: ReadonlySet<EntityKind> = new Set([
  'Holding',
  'Company',
  'Laboratory',
  'Platform',
  'Project',
]);

const VALID_CATEGORIES: ReadonlySet<ItemCategory> = new Set([
  'strategy',
  'process',
  'responsibility',
  'software',
]);

const VALID_STATUSES: ReadonlySet<ItemStatus> = new Set(['active', 'review', 'draft']);

export function countUniqueDomains(entities: OrgEntity[]): number {
  const seen = new Set<string>();
  for (const entity of entities) {
    const primary = entity.domain.trim().toLowerCase();
    if (primary) seen.add(primary);
    if (entity.extraDomains) {
      for (const extra of entity.extraDomains) {
        const norm = extra.trim().toLowerCase();
        if (norm) seen.add(norm);
      }
    }
  }
  return seen.size;
}

export function computeOverviewMetrics(snapshot: WorkspaceSnapshot): OverviewMetrics {
  const categoryCounts: Record<ItemCategory, number> = {
    strategy: 0,
    process: 0,
    responsibility: 0,
    software: 0,
  };

  let activeItems = 0;
  const pillarsPerSystem = new Map<SystemId, Set<ItemCategory>>();

  for (const sys of snapshot.systems) {
    pillarsPerSystem.set(sys.id, new Set());
  }

  for (const item of snapshot.items) {
    categoryCounts[item.category] += 1;
    if (item.status === 'active') activeItems += 1;
    const set = pillarsPerSystem.get(item.systemId);
    if (set) set.add(item.category);
  }

  let systemsWithFullPillars = 0;
  for (const set of pillarsPerSystem.values()) {
    if (set.size === 4) systemsWithFullPillars += 1;
  }

  return {
    systemCount: snapshot.systems.length,
    entityCount: snapshot.entities.length,
    domainCount: countUniqueDomains(snapshot.entities),
    officeCount: snapshot.offices.length,
    totalItems: snapshot.items.length,
    activeItems,
    categoryCounts,
    systemsWithFullPillars,
  };
}

export function getSystemBreakdown(
  systemId: SystemId,
  items: SystemItem[],
  entities: OrgEntity[]
): {
  total: number;
  byCategory: Record<ItemCategory, number>;
  linkedEntities: OrgEntity[];
} {
  const byCategory: Record<ItemCategory, number> = {
    strategy: 0,
    process: 0,
    responsibility: 0,
    software: 0,
  };
  let total = 0;
  for (const item of items) {
    if (item.systemId === systemId) {
      byCategory[item.category] += 1;
      total += 1;
    }
  }
  const linkedEntities = entities.filter((e) => e.systemIds.includes(systemId));
  return { total, byCategory, linkedEntities };
}

export function filterEntities(
  entities: OrgEntity[],
  options: {
    query?: string;
    cluster?: EntityCluster | 'All';
    systemId?: SystemId | 'All';
  }
): OrgEntity[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const cluster = options.cluster ?? 'All';
  const systemId = options.systemId ?? 'All';

  return entities.filter((entity) => {
    if (cluster !== 'All' && entity.cluster !== cluster) return false;
    if (systemId !== 'All' && !entity.systemIds.includes(systemId)) return false;
    if (!q) return true;

    const haystack = [
      entity.name,
      entity.parentGroup,
      entity.kind,
      entity.cluster,
      entity.roleSummary,
      entity.domain,
      ...(entity.extraDomains ?? []),
      entity.locationHub,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

export interface SystemItemFilterOptions {
  status?: ItemStatus | 'all';
  ownerRole?: string | 'all';
}

export function getDistinctSystemOwnerRoles(
  items: SystemItem[],
  systemId: SystemId
): string[] {
  const roles = new Set<string>();
  for (const item of items) {
    if (item.systemId === systemId && item.ownerRole.trim()) {
      roles.add(item.ownerRole.trim());
    }
  }
  return Array.from(roles).sort((a, b) => a.localeCompare(b));
}

export function filterSystemItems(
  items: SystemItem[],
  systemId: SystemId,
  category: ItemCategory | 'all',
  query?: string,
  options?: SystemItemFilterOptions
): SystemItem[] {
  const q = (query ?? '').trim().toLowerCase();
  const status = options?.status ?? 'all';
  const ownerRole = options?.ownerRole ?? 'all';

  return items.filter((item) => {
    if (item.systemId !== systemId) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (status !== 'all' && item.status !== status) return false;
    if (ownerRole !== 'all' && item.ownerRole.trim() !== ownerRole) return false;
    if (!q) return true;
    const statusLabel = item.status === 'review' ? 'in review' : item.status;
    const haystack = [
      item.title,
      item.description,
      item.ownerRole,
      item.linkedEntityName,
      statusLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function validateEntityInput(input: {
  name: string;
  parentGroup: string;
  kind: EntityKind;
  cluster: EntityCluster;
  roleSummary: string;
  domain: string;
  locationHub: string;
  systemIds: SystemId[];
}): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const parentGroup = input.parentGroup.trim();
  const roleSummary = input.roleSummary.trim();
  const domain = input.domain.trim();
  const locationHub = input.locationHub.trim();

  if (!name) {
    errors.name = 'Entity or project name is required.';
  } else if (name.length > BLUEPRINT_LIMITS.ENTITY_NAME_MAX) {
    errors.name = `Name must be ${BLUEPRINT_LIMITS.ENTITY_NAME_MAX} characters or fewer.`;
  }

  if (!parentGroup) {
    errors.parentGroup = 'Parent company or group is required.';
  } else if (parentGroup.length > BLUEPRINT_LIMITS.PARENT_GROUP_MAX) {
    errors.parentGroup = `Parent group must be ${BLUEPRINT_LIMITS.PARENT_GROUP_MAX} characters or fewer.`;
  }

  if (!VALID_KINDS.has(input.kind)) {
    errors.kind = 'Select a valid entity type.';
  }

  if (!VALID_CLUSTERS.has(input.cluster)) {
    errors.cluster = 'Select a valid operational cluster.';
  }

  if (!roleSummary) {
    errors.roleSummary = 'Operational summary is required.';
  } else if (roleSummary.length > BLUEPRINT_LIMITS.ROLE_SUMMARY_MAX) {
    errors.roleSummary = `Summary must be ${BLUEPRINT_LIMITS.ROLE_SUMMARY_MAX} characters or fewer.`;
  }

  if (domain.length > BLUEPRINT_LIMITS.DOMAIN_MAX) {
    errors.domain = `Domain must be ${BLUEPRINT_LIMITS.DOMAIN_MAX} characters or fewer.`;
  }

  if (!locationHub) {
    errors.locationHub = 'Primary hub location is required.';
  } else if (locationHub.length > BLUEPRINT_LIMITS.LOCATION_HUB_MAX) {
    errors.locationHub = `Location must be ${BLUEPRINT_LIMITS.LOCATION_HUB_MAX} characters or fewer.`;
  }

  if (input.systemIds.length > BLUEPRINT_LIMITS.MAX_SYSTEM_IDS) {
    errors.systemIds = 'An entity may link to at most 8 operational systems.';
  } else if (input.systemIds.some((id) => !VALID_SYSTEM_IDS.has(id))) {
    errors.systemIds = 'Invalid operational system selection.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSystemItemInput(input: {
  systemId: SystemId;
  category: ItemCategory;
  title: string;
  description: string;
  ownerRole: string;
  linkedEntityName: string;
  status: ItemStatus;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const description = input.description.trim();
  const ownerRole = input.ownerRole.trim();
  const linkedEntityName = input.linkedEntityName.trim();

  if (!VALID_SYSTEM_IDS.has(input.systemId)) {
    errors.systemId = 'Select a valid operational system.';
  }
  if (!VALID_CATEGORIES.has(input.category)) {
    errors.category = 'Select a valid operational category.';
  }
  if (!VALID_STATUSES.has(input.status)) {
    errors.status = 'Select a valid record status.';
  }

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length > BLUEPRINT_LIMITS.ITEM_TITLE_MAX) {
    errors.title = `Title must be ${BLUEPRINT_LIMITS.ITEM_TITLE_MAX} characters or fewer.`;
  }

  if (!description) {
    errors.description = 'Operational specification is required.';
  } else if (description.length > BLUEPRINT_LIMITS.ITEM_DESCRIPTION_MAX) {
    errors.description = `Specification must be ${BLUEPRINT_LIMITS.ITEM_DESCRIPTION_MAX} characters or fewer.`;
  }

  if (!ownerRole) {
    errors.ownerRole = 'Responsible role or owner is required.';
  } else if (ownerRole.length > BLUEPRINT_LIMITS.OWNER_ROLE_MAX) {
    errors.ownerRole = `Owner role must be ${BLUEPRINT_LIMITS.OWNER_ROLE_MAX} characters or fewer.`;
  }

  if (!linkedEntityName) {
    errors.linkedEntityName = 'Linked company or project is required.';
  } else if (linkedEntityName.length > BLUEPRINT_LIMITS.ENTITY_NAME_MAX) {
    errors.linkedEntityName = `Entity name must be ${BLUEPRINT_LIMITS.ENTITY_NAME_MAX} characters or fewer.`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function isValidFirestoreDocId(id: string): boolean {
  return id.length >= 1 && id.length <= BLUEPRINT_LIMITS.ID_MAX && BLUEPRINT_LIMITS.ID_PATTERN.test(id);
}

export function generateBlueprintJson(snapshot: WorkspaceSnapshot): string {
  const metrics = computeOverviewMetrics(snapshot);
  const payload = {
    schema: 'framework.operations.v1',
    workspace: snapshot.workspaceTitle,
    principal: snapshot.principalName,
    summary: metrics,
    operationalSystems: snapshot.systems.map((sys: OperationalSystem) => ({
      ...sys,
      strategies: snapshot.items.filter((i) => i.systemId === sys.id && i.category === 'strategy'),
      processes: snapshot.items.filter((i) => i.systemId === sys.id && i.category === 'process'),
      responsibilities: snapshot.items.filter(
        (i) => i.systemId === sys.id && i.category === 'responsibility'
      ),
      software: snapshot.items.filter((i) => i.systemId === sys.id && i.category === 'software'),
    })),
    organizationalStructure: snapshot.entities,
    globalOffices: snapshot.offices,
    directContacts: snapshot.contacts,
  };
  return JSON.stringify(payload, null, 2);
}

export function generateBlueprintMarkdown(snapshot: WorkspaceSnapshot): string {
  const metrics = computeOverviewMetrics(snapshot);
  const lines: string[] = [
    `# ${snapshot.workspaceTitle}`,
    `Principal: ${snapshot.principalName}`,
    `Coverage: ${metrics.systemCount} Core Operational Systems · ${metrics.entityCount} Entities & Projects · ${metrics.domainCount} Active Domains · ${metrics.officeCount} Global Hubs`,
    '',
    '## 8 Core Operational Systems',
  ];

  for (const sys of snapshot.systems) {
    lines.push(`### ${sys.number}. ${sys.name}`);
    lines.push(`Lead Entity: ${sys.leadCompany}`);
    lines.push(`Purpose: ${sys.purpose}`);
    const categories: ItemCategory[] = ['strategy', 'process', 'responsibility', 'software'];
    for (const cat of categories) {
      const catItems = snapshot.items.filter((i) => i.systemId === sys.id && i.category === cat);
      const label =
        cat === 'strategy'
          ? 'Strategies'
          : cat === 'process'
            ? 'Processes'
            : cat === 'responsibility'
              ? 'Responsibilities'
              : 'Software';
      lines.push(`- **${label}** (${catItems.length}):`);
      for (const item of catItems) {
        lines.push(
          `  - [${item.status.toUpperCase()}] ${item.title} (${item.linkedEntityName} — ${item.ownerRole}): ${item.description}`
        );
      }
    }
    lines.push('');
  }

  lines.push('## Organizational Structure');
  for (const ent of snapshot.entities) {
    const domains = [ent.domain, ...(ent.extraDomains ?? [])].filter(Boolean).join(', ');
    lines.push(
      `- **${ent.name}** (${ent.kind} · ${ent.cluster} · Parent: ${ent.parentGroup} · Hub: ${ent.locationHub})${domains ? ` — ${domains}` : ''}`
    );
    lines.push(`  ${ent.roleSummary}`);
  }

  lines.push('');
  lines.push('## Global Offices');
  for (const office of snapshot.offices) {
    lines.push(`- **${office.city}, ${office.country}**: ${office.address}`);
  }

  lines.push('');
  lines.push('## Direct Contact Lines');
  for (const c of snapshot.contacts) {
    lines.push(`- **${c.region} (${c.label})**: ${c.phone}`);
  }

  return lines.join('\n');
}
