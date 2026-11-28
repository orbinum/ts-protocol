import { unpackSubgroupViewingKey } from '../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE } from '../../../../foundation/encoding';
import { secretMulPoint } from '../../../../foundation/crypto/curve';
import { ENCRYPTED_MEMO_SIZE, MEMO_CIPHERTEXT_SIZE, MEMO_NONCE_SIZE } from '../../../memo/layout';
import { bytesToBjjScalar } from '../../../memo/scalar';

/**
 * `[ivsk]·ephPk` (x, 32 bytes little-endian), or null for a memo of the wrong size or
 * an ephemeral key outside the prime subgroup: a small-order one makes the secret one
 * of at most 8, and a mixed-order one tells its sender `ivsk mod 8`. An all-zero
 * ephemeral key is the public-memo convention: the secret is zero.
 */
export function memoSharedSecret(
    memo: Uint8Array,
    viewingSecretKey: Uint8Array
): Uint8Array | null {
    if (memo.length !== ENCRYPTED_MEMO_SIZE) return null;
    const ephPk = bytesToBigintLE(memo.subarray(MEMO_NONCE_SIZE + MEMO_CIPHERTEXT_SIZE));
    if (ephPk === 0n) return new Uint8Array(32);
    const point = unpackSubgroupViewingKey(ephPk);
    if (!point) return null;
    return bigintTo32Le(secretMulPoint(point, bytesToBjjScalar(viewingSecretKey))[0]);
}
