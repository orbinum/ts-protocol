/**
 * Why a locally built path was refused: the leaf is not at its offset, the block no
 * longer hashes to the tree's root for it, or the tree no longer folds to the anchor.
 * The caller falls back to asking the node.
 */
export class LocalPathMismatchError extends Error {
    constructor(readonly reason: 'block-root' | 'tree-root' | 'leaf-absent') {
        super(`local Merkle path refused: ${reason}`);
        this.name = 'LocalPathMismatchError';
    }
}
