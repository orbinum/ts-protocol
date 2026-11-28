import { MERKLE_DEPTH } from '../geometry';
import { hashPair } from './hash-pair';

const ZEROS: readonly bigint[] = (() => {
    const z = [0n];
    for (let l = 1; l <= MERKLE_DEPTH; l++) z.push(hashPair(z[l - 1]!, z[l - 1]!));
    return z;
})();

/** The root of an empty subtree of height `level`. Throws a `RangeError` past the tree's depth. */
export function zeroHash(level: number): bigint {
    const z = ZEROS[level];
    if (z === undefined) throw new RangeError(`no zero hash for level ${level}`);
    return z;
}
