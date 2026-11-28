/**
 * What the chain check needs (`client.privacy` fits): where a commitment sits at the
 * node's best block, which a reorg can revert, and, unless `finality: 'best'`, where
 * it sits in the finalized chain (null when it does not).
 */
export interface NoteTreeLookup {
    getMerkleProofByCommitment(commitmentHex: string): Promise<{ leafIndex: number }>;
    getFinalizedLeafIndex?(commitmentHex: string): Promise<number | null>;
}
