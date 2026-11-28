/**
 * Opening a note's memo: `nonce(12) ‖ ciphertext+MAC(136) ‖ ephPk(32)`, its key mixing
 * in the note's commitment so a memo lifted onto another note fails to open.
 */
export { memoEncryptionKey } from './memo-encryption-key';
export { memoEphPk } from './memo-eph-pk';
export type { MemoPlaintext } from './memo-plaintext';
export { memoSharedSecret } from './memo-shared-secret';
export { memoViewTag } from './memo-view-tag';
export { memoViewTagMatches } from './memo-view-tag-matches';
export { openMemo } from './open-memo';
export { proofSharedSecret } from './proof-shared-secret';
