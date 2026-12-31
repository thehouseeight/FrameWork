import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  isValidFirestoreDocId,
  validateEntityInput,
  validateSystemItemInput,
} from './src/utils/operations';

const rulesContent = readFileSync('./firestore.rules', 'utf8');

test('firestore.rules enforces default deny, email verification, and Eight Pillars guards', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /isValidId\(userId\)/);
  assert.match(rulesContent, /isValidOrgEntity\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidSystemItem\(incoming\(\)\)/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /existing\(\)\.ownerId == request\.auth\.uid/);
});

test('Dirty Dozen boundary payloads are rejected by client-side blueprint validators', () => {
  // Invalid doc ID poisoning
  assert.equal(isValidFirestoreDocId('bad$id'), false);
  assert.equal(isValidFirestoreDocId('x'.repeat(150)), false);

  // Oversized string value poisoning
  const oversized = validateSystemItemInput({
    systemId: 'sys-1',
    category: 'strategy',
    title: 'a'.repeat(181),
    description: 'Valid description',
    ownerRole: 'Principal',
    linkedEntityName: '8-Th Inc.',
    status: 'active',
  });
  assert.equal(oversized.valid, false);

  // Unbounded systemIds array (> 8)
  const unbounded = validateEntityInput({
    name: 'Test Entity',
    parentGroup: '8-Th Inc.',
    kind: 'Project',
    cluster: 'Ventures & Commerce',
    roleSummary: 'Summary',
    domain: 'https://8-th.com/',
    locationHub: 'Sarajevo',
    systemIds: [
      'sys-1',
      'sys-2',
      'sys-3',
      'sys-4',
      'sys-5',
      'sys-6',
      'sys-7',
      'sys-8',
      'sys-1',
    ],
  });
  assert.equal(unbounded.valid, false);
});
