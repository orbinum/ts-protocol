import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { BN254_R } from '../../../../foundation/crypto';
import { bytesToBigintLE } from '../../../../foundation/encoding';
import { ENCRYPTED_MEMO_SIZE, MEMO_CIPHERTEXT_SIZE, MEMO_NONCE_SIZE } from '../../../memo/layout';
import { memoEncryptionKey } from './memo-encryption-key';
import type { MemoPlaintext } from './memo-plaintext';

const MAX_MEMO_CIRCUIT_VERSION = 0xffff;

/**
 * The plaintext of `memo` bound to `commitment`, or null: wrong sizes, a wrong key, a
 * bad MAC, non-canonical field elements (Poseidon reduces mod `r`, so `x + r` would
 * open the same commitment as `x`), or a circuit version that is unset or out of
 * range. Never throws.
 */
export function openMemo(
    memo: Uint8Array,
    commitment: Uint8Array,
    sharedSecret: Uint8Array
): MemoPlaintext | null {
    if (memo.length !== ENCRYPTED_MEMO_SIZE || commitment.length !== 32) return null;
    if (sharedSecret.length !== 32) return null;
    let plaintext: Uint8Array;
    try {
        plaintext = chacha20poly1305(
            memoEncryptionKey(sharedSecret, commitment),
            memo.slice(0, MEMO_NONCE_SIZE)
        ).decrypt(memo.slice(MEMO_NONCE_SIZE, MEMO_NONCE_SIZE + MEMO_CIPHERTEXT_SIZE));
    } catch {
        return null;
    }
    const view = new DataView(plaintext.buffer, plaintext.byteOffset, plaintext.byteLength);
    const value = view.getBigUint64(0, true) | (view.getBigUint64(8, true) << 64n);
    const ownerPk = bytesToBigintLE(plaintext.subarray(16, 48));
    const blinding = bytesToBigintLE(plaintext.subarray(48, 80));
    const assetId = BigInt(view.getUint32(80, true));
    const sourcePk = bytesToBigintLE(plaintext.subarray(84, 116));
    const circuitVersion = view.getUint32(116, true);
    if (ownerPk >= BN254_R || blinding >= BN254_R) return null;
    if (circuitVersion === 0 || circuitVersion > MAX_MEMO_CIRCUIT_VERSION) return null;
    return { value, ownerPk, blinding, assetId, sourcePk, circuitVersion };
}
