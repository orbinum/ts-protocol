import type { RpcRequester, RpcV2NullifierStatus } from '../types';
import type { RawRpcV2NullifierStatus } from '../types/raw';

/** Whether a nullifier is spent. */
export async function getNullifierStatus(
    node: RpcRequester,
    nullifier: string
): Promise<RpcV2NullifierStatus> {
    const raw = await node.request<RawRpcV2NullifierStatus>('privacy_getNullifierStatus', [
        nullifier,
    ]);
    return {
        nullifier: raw.nullifier,
        isSpent: raw.is_spent,
    };
}
