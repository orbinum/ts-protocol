/** A Merkle proof as the node sends it. */
export type RawRpcV2MerkleProof = {
    root: string;
    path: string[];
    leaf_index: number;
    tree_depth: number;
    tree_id?: number;
};
