import { ENCRYPTED_MEMO_SIZE, MEMO_CIPHERTEXT_SIZE, MEMO_NONCE_SIZE } from '../../../memo/layout';

/** The ephemeral public key a memo publishes, its last 32 bytes; null for a wrong size. */
export function memoEphPk(memo: Uint8Array): Uint8Array | null {
    return memo.length === ENCRYPTED_MEMO_SIZE
        ? memo.slice(MEMO_NONCE_SIZE + MEMO_CIPHERTEXT_SIZE)
        : null;
}
