# MyWrite Security Specification (Phase 0)

## 1. Data Invariants
1. A `StudentProfile` at `/studentProfiles/{userId}` can only be created, read, or updated by the verified authenticated owner (`request.auth.uid == userId`), or read-only by the verified instructor email (`l2806895786@gmail.com`).
2. A `WritingRecord` at `/writingRecords/{recordId}` must always belong to the authenticated creator (`studentUid == request.auth.uid`), have `request.auth.token.email_verified == true`, and enforce `createdAt == request.time`.
3. Saved `WritingRecord` documents are immutable (`allow update, delete: if false`) so original first drafts, final texts, and AI assistance logs cannot be tampered with or deleted after submission, and Teacher View remains strictly read-only.
4. `allow list` on `/writingRecords` enforces `resource.data.studentUid == request.auth.uid || isTeacher()`, preventing students from listing other students' records even if they bypass the client query.
5. `isTeacher()` requires BOTH `request.auth.token.email_verified == true` AND `request.auth.token.email == 'l2806895786@gmail.com'`.
6. Every string field enforces `.size()` bounds and `isValidId()` checks document IDs (`^[a-zA-Z0-9_-]+$`, max 128 chars).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating a `WritingRecord` with `request.auth == null`.
2. **Identity Spoofing**: Student A (`uid_a`) creating a `WritingRecord` with `studentUid: "uid_b"`.
3. **Ghost Field / Shadow Write**: Creating a `WritingRecord` with an extra undeclared field `isApprovedByTeacher: true`.
4. **Email Spoofing**: Reading `/writingRecords` with `email: "l2806895786@gmail.com"` when `email_verified: false`.
5. **Cross-Student List Scrape**: Student A running an unfiltered collection query on `/writingRecords` without matching `studentUid == uid_a`.
6. **Cross-Student Get**: Student A requesting `get(/writingRecords/record_of_student_b)`.
7. **Teacher Write Attempt**: Teacher attempting `update` or `delete` on a student's `WritingRecord` (Teacher View is strictly read-only).
8. **Timestamp Forgery**: Student creating a `WritingRecord` with a backdated `createdAt` instead of `request.time`.
9. **Resource Exhaustion / Payload Bomb**: Student submitting a `firstDraft` or `finalText` exceeding 5000 characters, or an ID exceeding 128 characters.
10. **Array Poisoning**: Submitting `selectedKeywords` with > 15 items or non-string first element (`[123]`).
11. **Invalid Scaffolding Level**: Setting `currentLevel: 99` or `writingLevel: 0` outside `[1, 2, 3]`.
12. **Profile Hijack**: Student A updating `/studentProfiles/uid_b` or altering `uid` / `createdAt` on `/studentProfiles/uid_a`.
