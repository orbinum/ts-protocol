import { MEMO_CIPHERTEXT_SIZE } from './memo-ciphertext-size';
import { MEMO_EPH_PK_SIZE } from './memo-eph-pk-size';
import { MEMO_NONCE_SIZE } from './memo-nonce-size';

/**
 * An on-chain encrypted memo, 180 bytes: `nonce(12) ‖ ciphertext+MAC(136) ‖ ephPk(32)`.
 * Normative wire format: the chain stores it as an opaque blob.
 */
export const ENCRYPTED_MEMO_SIZE = MEMO_NONCE_SIZE + MEMO_CIPHERTEXT_SIZE + MEMO_EPH_PK_SIZE;
