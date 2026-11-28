/**
 * The shielded pool's Merkle tree as the chain reports it: its `root` (`0x` hex),
 * `treeSize` (leaves inserted so far) and `depth` (levels from leaf to root).
 */
export type MerkleTreeInfo = {
    root: string;
    treeSize: number;
    depth: number;
};
