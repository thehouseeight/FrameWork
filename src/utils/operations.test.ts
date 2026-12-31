import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_WORKSPACE } from '../data/seedOperations';
import {
  computeOverviewMetrics,
  countUniqueDomains,
  filterEntities,
  filterSystemItems,
  generateBlueprintJson,
  generateBlueprintMarkdown,
  getDistinctSystemOwnerRoles,
  getSystemBreakdown,
  isValidFirestoreDocId,
  validateEntityInput,
  validateSystemItemInput,
} from './operations';

test('seed workspace includes all 8 operational systems and full pillar coverage', () => {
  const metrics = computeOverviewMetrics(SEED_WORKSPACE);
  assert.equal(metrics.systemCount, 8);
  assert.equal(metrics.entityCount, 15);
  assert.equal(metrics.officeCount, 5);
  assert.equal(metrics.systemsWithFullPillars, 8);
  assert.ok(metrics.domainCount >= 20);
  assert.equal(metrics.totalItems, 32);
});

test('countUniqueDomains deduplicates domains case-insensitively across extraDomains', () => {
  const count = countUniqueDomains(SEED_WORKSPACE.entities);
  assert.equal(count, 22);
});

test('filterEntities filters accurately by cluster, system, and search query', () => {
  const micro = filterEntities(SEED_WORKSPACE.entities, {
    cluster: 'Microelectronics & R&D',
  });
  assert.equal(micro.length, 5);

  const sarajevo = filterEntities(SEED_WORKSPACE.entities, {
    query: 'Sarajevo',
  });
  assert.ok(sarajevo.some((e) => e.name === 'BIH SKI'));
  assert.ok(sarajevo.some((e) => e.name === 'Begeta Ecosystem'));

  const begeta = filterEntities(SEED_WORKSPACE.entities, {
    query: 'begeta.skin',
  });
  assert.equal(begeta.length, 1);
  assert.equal(begeta[0].name, 'Begeta Ecosystem');

  const sys4 = filterEntities(SEED_WORKSPACE.entities, {
    systemId: 'sys-4',
  });
  assert.ok(sys4.some((e) => e.name === 'Q Law'));
});

test('filterSystemItems narrows by system, category, status, ownerRole, and query', () => {
  const s2Processes = filterSystemItems(SEED_WORKSPACE.items, 'sys-2', 'process');
  assert.equal(s2Processes.length, 1);
  assert.match(s2Processes[0].title, /Cleanroom/);

  const s2Review = filterSystemItems(SEED_WORKSPACE.items, 'sys-2', 'all', '', {
    status: 'review',
  });
  assert.equal(s2Review.length, 1);
  assert.equal(s2Review[0].ownerRole, 'R&D Systems Administrator');

  const s2ByOwnerAndQuery = filterSystemItems(
    SEED_WORKSPACE.items,
    'sys-2',
    'all',
    'cleanroom',
    { status: 'active', ownerRole: 'Lead Fabrication Engineer' }
  );
  assert.equal(s2ByOwnerAndQuery.length, 1);
  assert.equal(s2ByOwnerAndQuery[0].category, 'process');

  const roles = getDistinctSystemOwnerRoles(SEED_WORKSPACE.items, 'sys-2');
  assert.deepEqual(roles, [
    'Chief R&D Officer',
    'Laboratory Director',
    'Lead Fabrication Engineer',
    'R&D Systems Administrator',
  ]);

  const breakdown = getSystemBreakdown('sys-2', SEED_WORKSPACE.items, SEED_WORKSPACE.entities);
  assert.equal(breakdown.total, 4);
  assert.equal(breakdown.byCategory.strategy, 1);
  assert.equal(breakdown.byCategory.process, 1);
  assert.equal(breakdown.byCategory.responsibility, 1);
  assert.equal(breakdown.byCategory.software, 1);
  assert.ok(breakdown.linkedEntities.some((e) => e.name === 'Art Electronics Labs Inc.'));
});

test('validateEntityInput rejects empty required fields and oversized strings', () => {
  const bad = validateEntityInput({
    name: '   ',
    parentGroup: '',
    kind: 'Company',
    cluster: 'Microelectronics & R&D',
    roleSummary: '',
    domain: '',
    locationHub: '',
    systemIds: ['sys-1'],
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.parentGroup);
  assert.ok(bad.errors.roleSummary);
  assert.ok(bad.errors.locationHub);

  const ok = validateEntityInput({
    name: 'Nano Photonics Lab',
    parentGroup: 'Art Electronics Labs Inc.',
    kind: 'Laboratory',
    cluster: 'Microelectronics & R&D',
    roleSummary: 'Optical waveguide prototyping and wafer metrology.',
    domain: 'https://x-laboratory.com/',
    locationHub: 'Berlin, Germany',
    systemIds: ['sys-2', 'sys-8'],
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateSystemItemInput enforces required fields and blueprint length boundaries', () => {
  const bad = validateSystemItemInput({
    systemId: 'sys-2',
    category: 'process',
    title: '',
    description: 'x'.repeat(805),
    ownerRole: '',
    linkedEntityName: '',
    status: 'active',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.description);
  assert.ok(bad.errors.ownerRole);
  assert.ok(bad.errors.linkedEntityName);
});

test('isValidFirestoreDocId enforces strict ID pattern and length limits', () => {
  assert.equal(isValidFirestoreDocId('ent-art-electronics-labs'), true);
  assert.equal(isValidFirestoreDocId('bad$id/path'), false);
  assert.equal(isValidFirestoreDocId(''), false);
  assert.equal(isValidFirestoreDocId('a'.repeat(129)), false);
});

test('AI blueprint exporters produce valid JSON and complete Markdown with offices and contacts', () => {
  const jsonStr = generateBlueprintJson(SEED_WORKSPACE);
  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.schema, 'framework.operations.v1');
  assert.equal(parsed.operationalSystems.length, 8);
  assert.equal(parsed.globalOffices.length, 5);
  assert.equal(parsed.directContacts.length, 5);

  const md = generateBlueprintMarkdown(SEED_WORKSPACE);
  assert.match(md, /Marsala Tita 8, 71000 Sarajevo/);
  assert.match(md, /1818 H Street, NW, Washington DC, 20433/);
  assert.match(md, /\+1 202 271 0882/);
  assert.match(md, /Art Electronics Labs Inc\./);
});
