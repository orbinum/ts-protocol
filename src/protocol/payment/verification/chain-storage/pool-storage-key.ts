import { blake2b } from '@noble/hashes/blake2.js';
import { fromHex, isHexOfLength, toHex } from '../../../../foundation/encoding';

/**
 * The storage key of `commitmentHex` in a `ShieldedPool` map keyed by commitment:
 * `prefix`, then `Blake2_128Concat` of the commitment's 32 raw bytes. Throws a
 * `TypeError` on anything but a 32-byte hex commitment, naming `caller`.
 */
export function poolStorageKey(prefix: string, commitmentHex: string, caller: string): string {
    if (!isHexOfLength(commitmentHex, 32)) {
        throw new TypeError(`${caller}: commitment must be 32-byte hex`);
    }
    const commitment = fromHex(commitmentHex);
    const key = new Uint8Array(32 + 16 + 32);
    key.set(fromHex(prefix), 0);
    key.set(blake2b(commitment, { dkLen: 16 }), 32);
    key.set(commitment, 48);
    return toHex(key);
}
