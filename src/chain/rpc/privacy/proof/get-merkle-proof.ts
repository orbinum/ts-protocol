import { withBusyRetry } from '../../busy';
import type { PrivacyMerkleProof, RpcRequester } from '../../types';
import type { RawRpcV2MerkleProof } from '../../types/raw';
import { mapMerkleProof } from './map-merkle-proof';

/**
 * The Merkle proof for a LEAF INDEX. The node declares the parameter `u32`, so a
 * commitment hex is rejected by deserialisation before any lookup runs;
 * `getMerkleProofByCommitment` is the one that takes a commitment.
 */
export async function getMerkleProof(
    node: RpcRequester,
    leafIndex: number
): Promise<PrivacyMerkleProof> {
    const raw = await withBusyRetry(() =>
        node.request<RawRpcV2MerkleProof>('privacy_getMerkleProof', [leafIndex])
    );
    return mapMerkleProof(raw);
}
