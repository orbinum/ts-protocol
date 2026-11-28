import type { RpcRequester, RpcV2NullifierStatus } from '../types';

/**
 * Whether a nullifier is spent. The answer must echo the nullifier asked about (in any
 * letter case) and carry a boolean `is_spent`, or this throws: a node answering
 * `"false"`, nothing, or another nullifier's status must not read as unspent.
 */
export async function getNullifierStatus(
    node: RpcRequester,
    nullifier: string
): Promise<RpcV2NullifierStatus> {
    const raw = await node.request<unknown>('privacy_getNullifierStatus', [nullifier]);
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    if (typeof r['is_spent'] !== 'boolean') {
        throw new Error('nullifier status: the node returned no boolean is_spent');
    }
    if (
        typeof r['nullifier'] !== 'string' ||
        r['nullifier'].toLowerCase() !== nullifier.toLowerCase()
    ) {
        throw new Error('nullifier status: the node answered for another nullifier');
    }
    return { nullifier: r['nullifier'], isSpent: r['is_spent'] };
}
