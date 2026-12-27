# Security Specification — aimultinexa.dsa.learn

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{uid}` and its subcollections (`progress`, `submissions`, `benchmarks`) may only be read or written by the authenticated owner whose `request.auth.uid == uid`.
2. **Verified Email for Writes**: All write operations (`create`, `update`, `delete`) require `request.auth.token.email_verified == true` (satisfied by Google Sign-In).
3. **No Unsolicited PII**: User profiles only store `displayName`, `photoURL`, `createdAt`, `lastActiveDate`, and `streak`.
4. **Immutable Audit History**: `submissions` and `benchmarks` are append-only (no client `update`). `users/{uid}.createdAt` is immutable after creation.
5. **Bounded Payloads**: Every string and array has explicit `.size()` bounds to prevent Denial-of-Wallet attacks. IDs match `^[a-zA-Z0-9_\-]+$`.
6. **Temporal Integrity**: `createdAt` on creates and `updatedAt` on progress writes must equal `request.time`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/alice` -> DENIED.
2. Authenticated user `bob` reading `/users/alice/progress/two-sum` -> DENIED.
3. Authenticated user `bob` listing `/users/alice/submissions` -> DENIED.
4. User `alice` creating `/users/alice` with unverified email -> DENIED.
5. User `alice` injecting extra shadow field `isAdmin: true` into `/users/alice` -> DENIED.
6. User `alice` setting `streak: -5` on `/users/alice` -> DENIED.
7. User `alice` overwriting `createdAt` on `/users/alice` update -> DENIED.
8. User `alice` setting invalid verdict `"Hacked"` on submission -> DENIED.
9. User `alice` submitting a 100 KB `code` string -> DENIED.
10. User `alice` passing `moduleId` containing spaces or `../` path traversal -> DENIED.
11. User `alice` creating benchmark with 500 entries in `results` -> DENIED.
12. User `alice` attempting to update an existing immutable submission -> DENIED.
