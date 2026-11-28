import type { RawRpcV2PoolAssetBalance } from './raw-pool-asset-balance';

/**
 * Pool statistics as the node sends them. `total_balance` and `asset_balances` are
 * optional because this is what a node SENT, not what the type system was promised:
 * `request<T>()` asserts the shape and validates nothing, and a runtime that omits
 * one made the mapper throw.
 */
export type RawRpcV2PoolStats = {
    merkle_root: string;
    commitment_count: number;
    nullifier_count: number;
    total_balance?: string | number;
    asset_balances?: RawRpcV2PoolAssetBalance[];
    tree_depth: number;
};
