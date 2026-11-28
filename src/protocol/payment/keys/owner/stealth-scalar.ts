import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { BABYJUB_SUBORDER } from '../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE } from '../../../../foundation/encoding';

const STEALTH_INFO = new TextEncoder().encode('orbinum-stealth-v1');

/**
 * The stealth scalar of a payment to `ownerPk`:
 * `HKDF-SHA256(sharedSecret, salt = ownerPk LE, "orbinum-stealth-v1") mod suborder`,
 * never zero. The owner key adds it to the base point, the spending key to itself.
 */
export function stealthScalar(sharedSecret: Uint8Array, ownerPk: bigint): bigint {
    const bytes = hkdf(sha256, sharedSecret, bigintTo32Le(ownerPk), STEALTH_INFO, 32);
    return bytesToBigintLE(bytes) % BABYJUB_SUBORDER || 1n;
}
