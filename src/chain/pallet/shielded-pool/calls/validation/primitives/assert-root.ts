import { BN254_R, leHexToBigint } from '../../../../../../foundation';
import { assertHash } from './assert-hash';

/**
 * A Merkle root as the pallet matches it: a canonical field element in 32-byte
 * little-endian hex. `r + x` names the same field element as `x` but no root the chain
 * ever recorded, so the spend would fail as an unknown root after a proof was paid for.
 */
export function assertRoot(root: string, field: string): void {
    assertHash(root, field);
    if (leHexToBigint(root) >= BN254_R) {
        throw new Error(`${field}: not a canonical field element`);
    }
}
