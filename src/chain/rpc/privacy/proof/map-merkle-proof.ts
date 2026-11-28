import type { PrivacyMerkleProof } from '../../types';
import type { RawRpcV2MerkleProof } from '../../types/raw';

/** A node's Merkle proof with its fields camelCased. */
export function mapMerkleProof(raw: RawRpcV2MerkleProof): PrivacyMerkleProof {
    return {
        path: raw.path,
        leafIndex: raw.leaf_index,
        treeDepth: raw.tree_depth,
        treeId: raw.tree_id,
        root: raw.root,
    };
}
