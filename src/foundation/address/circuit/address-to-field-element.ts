import { blake2b } from '@noble/hashes/blake2.js';
import { BN254_R } from '../../crypto';
import { bytesToBigintLE, fromHex, isHexOfLength } from '../../encoding';
import { addressToAccountIdHex } from '../account';

const RECIPIENT_RULES: ReadonlySet<number> = new Set([3]);

/**
 * Any address as the BN254 scalar the unshield circuit takes for its `recipient`:
 * the AccountId32 (an EVM address mapped `H160 ++ [0x00; 12]`), `blake2_256`, read
 * little-endian, mod `BN254_R`. The chain applies the same rule; the hash keeps two
 * accounts from mapping to one scalar, so a pending unshield cannot be redirected.
 *
 * Only circuit versions whose rule is known (unshield v3) are accepted: guessing
 * another's would prove against a different recipient.
 */
export function addressToFieldElement(address: string, circuitVersion: number): bigint {
    if (!RECIPIENT_RULES.has(circuitVersion)) {
        throw new Error(`No recipient encoding for circuit version ${circuitVersion}`);
    }
    const accountIdHex = addressToAccountIdHex(address);
    if (!accountIdHex) throw new Error(`Cannot resolve address to AccountId32: ${address}`);
    if (!isHexOfLength(accountIdHex, 32)) {
        throw new Error(`AccountId32 must be 32 bytes of hex: ${accountIdHex}`);
    }
    return bytesToBigintLE(blake2b(fromHex(accountIdHex), { dkLen: 32 })) % BN254_R;
}
