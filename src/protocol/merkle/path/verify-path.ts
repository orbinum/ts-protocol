import { isValidLeafIndex, LEAVES_PER_TREE } from '../../forest';
import { MERKLE_DEPTH } from '../geometry';
import { hashPair } from '../hash';

/** Whether `path` takes `leaf` at `leafIndex` to `root`. */
export function verifyPath(
    leaf: bigint,
    leafIndex: number,
    path: readonly bigint[],
    root: bigint
): boolean {
    if (path.length !== MERKLE_DEPTH || !isValidLeafIndex(leafIndex)) return false;
    const local = leafIndex % LEAVES_PER_TREE;
    let cur = leaf;
    for (let level = 0; level < MERKLE_DEPTH; level++) {
        cur = (local >> level) & 1 ? hashPair(path[level]!, cur) : hashPair(cur, path[level]!);
    }
    return cur === root;
}
