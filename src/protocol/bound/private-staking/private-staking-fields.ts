import type { PrivateStakingAction } from './private-staking-action';

/** The action with the runtime's field names, its keys rendered by `key`. */
export function privateStakingFields<K>(
    action: PrivateStakingAction,
    key: (bytes: Uint8Array) => K
) {
    const { value } = action;
    const common = {
        pool_id: value.poolId,
        owner_pk: key(value.ownerPk),
        blinding: key(value.blinding),
    };
    return action.type === 'Enter'
        ? { type: 'Enter' as const, value: { ...common, min_shares: action.value.minShares } }
        : { type: 'Exit' as const, value: { ...common, min_value: action.value.minValue } };
}
