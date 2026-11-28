import type { ShieldBatchParams } from '../../types';
import { shieldCallArgs } from './shield-call-args';

/**
 * `ShieldedPool.shield_batch`'s arguments. Each operation is a tuple in the `shield`
 * call's argument order: the codec reads it positionally, and a named object is
 * mis-encoded.
 */
export function shieldBatchCallArgs(params: ShieldBatchParams) {
    const operations = params.items.map((item, i) => {
        const a = shieldCallArgs(item, `shieldBatch.items[${i}]`);
        return [
            a.asset_id,
            a.amount,
            a.commitment,
            a.encrypted_memo,
            a.proof,
            a.circuit_version,
        ] as const;
    });
    return { operations };
}
