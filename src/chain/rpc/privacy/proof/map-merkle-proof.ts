import { BN254_R, isHexOfLength, leHexToBigint } from '../../../../foundation';
import { isValidLeafIndex, treeIdOf } from '../../../../protocol/forest';
import { MERKLE_DEPTH } from '../../../../protocol/merkle';
import type { PrivacyMerkleProof } from '../../types';

const fail = (what: string): never => {
    throw new Error(`merkle proof: the node returned ${what}`);
};

const fieldHex = (v: unknown, what: string): string =>
    isHexOfLength(v, 32) && leHexToBigint(v) < BN254_R ? v : fail(what);

/**
 * A node's Merkle proof with its fields camelCased, checked first: a real leaf index,
 * the tree it names (when given) being that index's tree, depth `MERKLE_DEPTH` with a
 * sibling per level, and the root and every sibling a canonical 32-byte field element.
 * A malformed answer throws rather than reaching a prover, where it would fail late or
 * name another position.
 */
export function mapMerkleProof(raw: unknown): PrivacyMerkleProof {
    if (!raw || typeof raw !== 'object') return fail('no proof');
    const r = raw as Record<string, unknown>;
    const leafIndex = r['leaf_index'];
    if (!isValidLeafIndex(leafIndex as number)) return fail('an invalid leaf index');
    const treeId = r['tree_id'];
    if (
        treeId !== undefined &&
        treeId !== null &&
        treeId !== treeIdOf({ leafIndex: leafIndex as number })
    ) {
        fail('a tree id that is not the leaf’s');
    }
    if (r['tree_depth'] !== MERKLE_DEPTH) fail('an unexpected tree depth');
    const path = r['path'];
    if (!Array.isArray(path) || path.length !== MERKLE_DEPTH) fail('a path of the wrong length');
    return {
        path: (path as unknown[]).map((s) => fieldHex(s, 'a malformed sibling')),
        leafIndex: leafIndex as number,
        treeDepth: MERKLE_DEPTH,
        ...(typeof treeId === 'number' ? { treeId } : {}),
        root: fieldHex(r['root'], 'a malformed root'),
    };
}
