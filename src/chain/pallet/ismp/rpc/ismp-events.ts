import type { RpcRequester } from '../../../rpc';

/**
 * ISMP events in a block range, keyed by block hash: a map, not an array, with blocks
 * without ISMP activity present as empty arrays, so the keys describe the range scanned
 * and not the blocks that matched.
 */
export function ismpEvents(
    node: RpcRequester,
    from: number,
    to: number
): Promise<Record<string, unknown[]>> {
    return node.request<Record<string, unknown[]>>('ismp_queryEvents', [from, to]);
}
