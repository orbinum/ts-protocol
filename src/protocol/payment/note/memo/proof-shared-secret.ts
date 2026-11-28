import { packPoint } from '@zk-kit/baby-jubjub';
import { bigintTo32Le } from '../../../../foundation/encoding';
import { fastMulBase, fastMulPoint } from '../../../../foundation/crypto/curve';
import { ENCRYPTED_MEMO_SIZE, MEMO_CIPHERTEXT_SIZE, MEMO_NONCE_SIZE } from '../../../memo/layout';
import { bytesToBjjScalar } from '../../../memo/scalar';

/**
 * `[ephSk]·ivk` (x, 32 bytes little-endian), the secret the recipient reaches with
 * `memoSharedSecret`, or null unless `ephemeralSecretKey` is the one the memo was
 * sealed with (`[ephSk]·B` is the memo's ephemeral key): that check is what makes a
 * payer's proof verifiable. `viewingKey` is a prime-subgroup point; the proof made
 * the ephemeral public, so the fast multiplication leaks nothing.
 */
export function proofSharedSecret(
    memo: Uint8Array,
    ephemeralSecretKey: Uint8Array,
    viewingKey: [bigint, bigint]
): Uint8Array | null {
    if (memo.length !== ENCRYPTED_MEMO_SIZE || ephemeralSecretKey.length !== 32) return null;
    const scalar = bytesToBjjScalar(ephemeralSecretKey);
    const ephPk = bigintTo32Le(packPoint(fastMulBase(scalar)) as bigint);
    const sealedWith = memo.subarray(MEMO_NONCE_SIZE + MEMO_CIPHERTEXT_SIZE);
    if (!ephPk.every((byte, i) => byte === sealedWith[i])) return null;
    return bigintTo32Le(fastMulPoint(viewingKey, scalar)[0]);
}
