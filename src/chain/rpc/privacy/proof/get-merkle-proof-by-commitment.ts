import { withBusyRetry } from '../../busy';
import type { PrivacyMerkleProof, RpcRequester } from '../../types';
import type { RawRpcV2MerkleProof } from '../../types/raw';
import { mapMerkleProof } from './map-merkle-proof';

/**
 * The inclusion proof of a commitment, bundled with the Merkle root, both resolved by
 * `privacy_getMerkleProofByCommitment` under the same block hash, so the path is
 * consistent with the root. Read at the best block, which a reorganisation can revert;
 * `getFinalizedLeafIndex` reads the finalized one.
 */
export async function getMerkleProofByCommitment(
    node: RpcRequester,
    commitmentHex: string
): Promise<PrivacyMerkleProof> {
    const raw = await withBusyRetry(() =>
        node.request<RawRpcV2MerkleProof>('privacy_getMerkleProofByCommitment', [commitmentHex])
    );
    return mapMerkleProof(raw);
}
