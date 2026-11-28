import type { ShieldParams } from '../../types';
import { assertShieldParams } from '../validation';

/** `ShieldedPool.shield`'s arguments, by name. */
export function shieldCallArgs(params: ShieldParams, where = 'shield') {
    assertShieldParams(params, where);
    return {
        asset_id: params.assetId,
        amount: params.amount,
        commitment: params.commitment,
        encrypted_memo: params.encryptedMemo,
        proof: params.proof,
        circuit_version: params.circuitVersion,
    };
}
