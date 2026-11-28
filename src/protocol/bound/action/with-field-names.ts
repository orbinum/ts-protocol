import { privateCallFields } from '../private-call';
import { privateStakingFields } from '../private-staking';
import type { BoundAction } from './bound-action';
import { checkBoundAction } from './check-bound-action';

/**
 * The action checked and with the runtime's field names: `key` renders the 32-byte
 * keys and `address` a private call step's 20-byte target.
 */
export function withFieldNames<K, A>(
    action: BoundAction,
    key: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    checkBoundAction(action);
    return action.type === 'PrivateCall'
        ? { type: 'PrivateCall' as const, value: privateCallFields(action.value, key, address) }
        : { type: 'PrivateStaking' as const, value: privateStakingFields(action.value, key) };
}
