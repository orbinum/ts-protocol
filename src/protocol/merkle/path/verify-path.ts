import { BN254_R } from '../../../foundation/crypto';
import { isValidLeafIndex, LEAVES_PER_TREE } from '../../forest';
import { MERKLE_DEPTH } from '../geometry';
import { hashPair } from '../hash';

const isField = (v: unknown): v is bigint => typeof v === 'bigint' && v >= 0n && v < BN254_R;

/**
 * Whether `path` takes `leaf` at `leafIndex` to `root`. Every value must be a field
 * element in `[0, r)`: Poseidon reduces its inputs, so `x + r` would hash like `x` and
 * a path, leaf or root spelled out of range would pass as another value.
 */
export function verifyPath(
    leaf: bigint,
    leafIndex: number,
    path: readonly bigint[],
    root: bigint
): boolean {
    if (!Array.isArray(path) || path.length !== MERKLE_DEPTH || !isValidLeafIndex(leafIndex)) {
        return false;
    }
    if (!isField(leaf) || !isField(root)) return false;
    for (let level = 0; level < MERKLE_DEPTH; level++) if (!isField(path[level])) return false;
    const local = leafIndex % LEAVES_PER_TREE;
    let cur = leaf;
    for (let level = 0; level < MERKLE_DEPTH; level++) {
        cur = (local >> level) & 1 ? hashPair(path[level]!, cur) : hashPair(cur, path[level]!);
    }
    return cur === root;
}
