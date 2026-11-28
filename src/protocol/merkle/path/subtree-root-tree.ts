import { BLOCKS_PER_TREE, MERKLE_DEPTH, SUBTREE_LEVEL } from '../geometry';
import { assertField, hashPair, zeroHash } from '../hash';

/**
 * The upper levels of one tree, over its level-6 subtree roots: `roots[i]` is block
 * `i`'s root, the first `finalCount` are final (their blocks are full), and past the
 * last root every node is empty. `memo` keeps the roots of subtrees made only of final
 * blocks, keyed `level:index`; shared across snapshots of one tree, it never goes
 * stale. `blocks` is the number of roots, `node(level, index)` a node at level 6 or
 * above, `siblings(block)` a block's siblings at levels 6..19, `root()` the tree's root.
 */
export class SubtreeRootTree {
    constructor(
        private readonly roots: readonly bigint[],
        private readonly finalCount: number,
        private readonly memo: Map<string, bigint> = new Map()
    ) {
        if (roots.length > BLOCKS_PER_TREE) {
            throw new RangeError(`a tree has at most ${BLOCKS_PER_TREE} blocks`);
        }
        if (!Number.isInteger(finalCount) || finalCount < 0 || finalCount > roots.length) {
            throw new RangeError('finalCount must be within the roots');
        }
        roots.forEach((root, i) => assertField(root, `subtree root ${i}`));
    }

    get blocks(): number {
        return this.roots.length;
    }

    node(level: number, index: number): bigint {
        if (level < SUBTREE_LEVEL || level > MERKLE_DEPTH) throw new RangeError(`level ${level}`);
        const span = 2 ** (level - SUBTREE_LEVEL);
        const first = index * span;
        if (first >= this.roots.length) return zeroHash(level);
        if (level === SUBTREE_LEVEL) return this.roots[index]!;
        const final = first + span <= this.finalCount;
        const key = `${level}:${index}`;
        if (final) {
            const hit = this.memo.get(key);
            if (hit !== undefined) return hit;
        }
        const value = hashPair(
            this.node(level - 1, 2 * index),
            this.node(level - 1, 2 * index + 1)
        );
        if (final) this.memo.set(key, value);
        return value;
    }

    siblings(block: number): bigint[] {
        const out: bigint[] = [];
        for (let level = SUBTREE_LEVEL; level < MERKLE_DEPTH; level++) {
            out.push(this.node(level, (block >> (level - SUBTREE_LEVEL)) ^ 1));
        }
        return out;
    }

    root(): bigint {
        return this.node(MERKLE_DEPTH, 0);
    }
}
