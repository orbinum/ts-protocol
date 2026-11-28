import { isHexOfLength, leHexToBigint } from '../../../../foundation';
import { verifyPath } from '../../../../protocol/merkle';
import { withBusyRetry } from '../../busy';
import type { PrivacyMerkleProof, RpcRequester } from '../../types';
import { mapMerkleProof } from './map-merkle-proof';

/**
 * The inclusion proof of a commitment, bundled with the Merkle root, both resolved by
 * `privacy_getMerkleProofByCommitment` under the same block hash, so the path is
 * consistent with the root. Read at the best block, which a reorganisation can revert;
 * `getFinalizedLeafIndex` reads the finalized one. The path must take the commitment
 * to the root at the leaf index the node names, or this throws: a node cannot hand
 * back another note's position.
 */
export async function getMerkleProofByCommitment(
    node: RpcRequester,
    commitmentHex: string
): Promise<PrivacyMerkleProof> {
    if (!isHexOfLength(commitmentHex, 32)) {
        throw new TypeError('getMerkleProofByCommitment: commitment must be 32-byte hex');
    }
    const raw = await withBusyRetry(() =>
        node.request<unknown>('privacy_getMerkleProofByCommitment', [commitmentHex])
    );
    const proof = mapMerkleProof(raw);
    const consistent = verifyPath(
        leHexToBigint(commitmentHex),
        proof.leafIndex,
        proof.path.map(leHexToBigint),
        leHexToBigint(proof.root)
    );
    if (!consistent)
        throw new Error('merkle proof: the path does not take the commitment to the root');
    return proof;
}
