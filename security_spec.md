# FrameWork Firestore Security Specification

## 1. Data Invariants
1. A workspace document `/workspaces/{userId}` can only be read or modified by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Every subcollection document under `/workspaces/{userId}/entities/{entityId}` and `/workspaces/{userId}/systemItems/{itemId}` MUST belong to an existing parent `/workspaces/{userId}` (Master Gate via `get()`/`exists()`), have `ownerId == userId`, and pass strict `isValidId()` path validation.
3. No unverified email (`email_verified == false`) or anonymous user may write to Firestore.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. String sizes, enum allowlists, and array bounds (`systemIds.size() <= 8`) are enforced on every create and update to block resource poisoning and shadow fields.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read**: `get /workspaces/userA` with `auth = null`.
2. **Cross-tenant read**: `get /workspaces/userA/entities/ent1` as `userB`.
3. **Cross-tenant list**: `list /workspaces/userA/systemItems` as `userB`.
4. **Unverified email write**: `create /workspaces/userA` with `auth.uid = 'userA', email_verified = false`.
5. **Identity spoofing**: `create /workspaces/userA/entities/ent1` as `userA` with `ownerId: 'userB'`.
6. **Orphaned subcollection write**: `create /workspaces/userA/entities/ent1` when parent `/workspaces/userA` does not exist.
7. **Shadow field injection**: `create /workspaces/userA` with extra key `isAdmin: true`.
8. **Invalid path ID poisoning**: `create /workspaces/userA/entities/bad$id` (fails `isValidId`).
9. **Client timestamp forgery**: `create /workspaces/userA` with `createdAt` set to a client-chosen past timestamp instead of `request.time`.
10. **Immutable field tampering**: `update /workspaces/userA/entities/ent1` changing `ownerId` or `createdAt`.
11. **Value poisoning / oversized string**: `update /workspaces/userA/systemItems/item1` with 2,000-char `title`.
12. **Unbounded array / invalid enum**: `create /workspaces/userA/entities/ent1` with `systemIds` of length 12 or `cluster: 'Unknown'`.
