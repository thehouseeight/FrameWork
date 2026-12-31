export type SystemId =
  | 'sys-1'
  | 'sys-2'
  | 'sys-3'
  | 'sys-4'
  | 'sys-5'
  | 'sys-6'
  | 'sys-7'
  | 'sys-8';

export type ItemCategory = 'strategy' | 'process' | 'responsibility' | 'software';

export type ItemStatus = 'active' | 'review' | 'draft';

export type EntityKind = 'Holding' | 'Company' | 'Laboratory' | 'Platform' | 'Project';

export type EntityCluster =
  | 'Microelectronics & R&D'
  | 'Labs & Platforms'
  | 'Ventures & Commerce'
  | 'Legal & Leadership';

export type WorkspaceView = 'overview' | 'systems' | 'org' | 'directory';

export interface OperationalSystem {
  id: SystemId;
  number: string;
  name: string;
  shortName: string;
  purpose: string;
  leadCompany: string;
}

export interface OrgEntity {
  id: string;
  name: string;
  parentGroup: string;
  kind: EntityKind;
  cluster: EntityCluster;
  roleSummary: string;
  domain: string;
  extraDomains?: string[];
  locationHub: string;
  systemIds: SystemId[];
  updatedAt: string;
}

export interface SystemItem {
  id: string;
  systemId: SystemId;
  category: ItemCategory;
  title: string;
  description: string;
  ownerRole: string;
  linkedEntityName: string;
  status: ItemStatus;
  updatedAt: string;
}

export interface OfficeLocation {
  id: string;
  city: string;
  country: string;
  regionTag: string;
  address: string;
  focus: string;
}

export interface ContactLine {
  id: string;
  label: string;
  region: string;
  phone: string;
}

export interface WorkspaceSnapshot {
  workspaceTitle: string;
  principalName: string;
  systems: OperationalSystem[];
  entities: OrgEntity[];
  items: SystemItem[];
  offices: OfficeLocation[];
  contacts: ContactLine[];
}

export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  ENTITY_NAME_MAX: 160,
  PARENT_GROUP_MAX: 160,
  ROLE_SUMMARY_MAX: 600,
  DOMAIN_MAX: 200,
  LOCATION_HUB_MAX: 140,
  MAX_SYSTEM_IDS: 8,
  ITEM_TITLE_MAX: 180,
  ITEM_DESCRIPTION_MAX: 800,
  OWNER_ROLE_MAX: 140,
} as const;
