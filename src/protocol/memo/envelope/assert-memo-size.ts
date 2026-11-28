import { ENCRYPTED_MEMO_SIZE } from '../layout';

/**
 * Throws unless `bytes` is a 180-byte encrypted memo. For the boundaries (extrinsic
 * builders, precompile encoders), so a malformed memo fails here rather than on chain.
 */
export function assertMemoSize(bytes: Uint8Array, context?: string): void {
    if (bytes.length !== ENCRYPTED_MEMO_SIZE) {
        const ctx = context ? ` (${context})` : '';
        throw new Error(
            `EncryptedMemo: invalid size${ctx} — expected ${ENCRYPTED_MEMO_SIZE} bytes, got ${bytes.length}`
        );
    }
}
