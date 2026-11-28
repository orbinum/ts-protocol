import { isValidLeafIndex, LEAVES_PER_TREE } from '../../forest';
import { LEAVES_PER_BLOCK, SUBTREE_LEVEL } from '../geometry';
import { assertField } from '../hash';
import { blockPath } from './block-path';
import { LocalPathMismatchError } from './local-path-mismatch-error';
import type { SubtreeRootTree } from './subtree-root-tree';

/**
 * The path of the leaf at global `leafIndex`, built locally. The leaf must sit at its
 * offset in `blockLeaves`, those leaves must hash to the tree's root for the block,
 * and the tree must fold to `anchorRoot`, the root the node served with the subtree
 * roots. Any mismatch throws `LocalPathMismatchError`; malformed input, a
 * `RangeError`. A path that passes is what the chain accepts for that root.
 */
export function buildLocalPath(params: {
    leafIndex: number;
    leaf: bigint;
    blockLeaves: readonly bigint[];
    tree: SubtreeRootTree;
    anchorRoot: bigint;
}): bigint[] {
    if (!isValidLeafIndex(params.leafIndex)) throw new RangeError(`leaf index ${params.leafIndex}`);
    assertField(params.leaf, 'leaf');
    assertField(params.anchorRoot, 'anchor root');
    const local = params.leafIndex % LEAVES_PER_TREE;
    const block = Math.floor(local / LEAVES_PER_BLOCK);
    const offset = local % LEAVES_PER_BLOCK;
    if (params.blockLeaves[offset] !== params.leaf) throw new LocalPathMismatchError('leaf-absent');
    const lower = blockPath(params.blockLeaves, offset);
    if (block >= params.tree.blocks || params.tree.node(SUBTREE_LEVEL, block) !== lower.root) {
        throw new LocalPathMismatchError('block-root');
    }
    if (params.tree.root() !== params.anchorRoot) throw new LocalPathMismatchError('tree-root');
    return [...lower.siblings, ...params.tree.siblings(block)];
}
