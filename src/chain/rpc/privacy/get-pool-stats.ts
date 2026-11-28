import type { RpcRequester, RpcV2PoolAssetBalance, RpcV2PoolStats } from '../types';
import type { RawRpcV2PoolAssetBalance, RawRpcV2PoolStats } from '../types/raw';

const mapAssetBalance = (balance: RawRpcV2PoolAssetBalance): RpcV2PoolAssetBalance => ({
    assetId: balance.asset_id,
    balance: balance.balance.toString(),
});

/** The shielded pool's aggregate statistics; a total or balances list the node omits reads as zero or empty. */
export async function getPoolStats(node: RpcRequester): Promise<RpcV2PoolStats> {
    const raw = await node.request<RawRpcV2PoolStats>('privacy_getPoolStats', []);
    return {
        merkleRoot: raw.merkle_root,
        commitmentCount: raw.commitment_count,
        nullifierCount: raw.nullifier_count,
        totalBalance: raw.total_balance?.toString() ?? '0',
        assetBalances: (raw.asset_balances ?? []).map(mapAssetBalance),
        treeDepth: raw.tree_depth,
    };
}
