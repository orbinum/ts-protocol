import { LEAVES_PER_BLOCK, SUBTREE_LEVEL } from '../geometry';
import { assertField, hashPair, zeroHash } from '../hash';

/**
 * The lower siblings of the leaf at `offset` in its block, and the block's root.
 * Leaves past the last one inserted are empty.
 */
export function blockPath(
    blockLeaves: readonly bigint[],
    offset: number
): { siblings: bigint[]; root: bigint } {
    if (blockLeaves.length > LEAVES_PER_BLOCK) throw new RangeError('a block holds 64 leaves');
    if (!Number.isInteger(offset) || offset < 0 || offset >= LEAVES_PER_BLOCK) {
        throw new RangeError(`offset ${offset} is outside a block`);
    }
    blockLeaves.forEach((leaf, i) => assertField(leaf, `leaf ${i}`));
    let layer = Array.from({ length: LEAVES_PER_BLOCK }, (_, i) => blockLeaves[i] ?? zeroHash(0));
    const siblings: bigint[] = [];
    for (let level = 0; level < SUBTREE_LEVEL; level++) {
        siblings.push(layer[(offset >> level) ^ 1]!);
        const next: bigint[] = [];
        for (let i = 0; i < layer.length; i += 2) next.push(hashPair(layer[i]!, layer[i + 1]!));
        layer = next;
    }
    return { siblings, root: layer[0]! };
}
