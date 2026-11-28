import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { submitBareTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import type { BoundSpendParams } from '../../types';
import { boundSpendCallArgs } from '../args';
import { poolTx } from './pool-tx';

/**
 * Spends a note into a runtime action (runtime spec 22): private staking's `Enter` (an
 * ORB note) or `Exit` (a share note), or a private call. Always submitted UNSIGNED, like
 * `unshield`; the proof is an unshield proof whose recipient is the action's executor
 * and whose `memo_hash` is `boundSpendDigest(genesis, action, changeEncryptedMemo)`.
 */
export async function boundSpend(
    substrate: SubstrateClient,
    params: BoundSpendParams,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'bound_spend', boundSpendCallArgs(params));
    return submitBareTx(tx, substrate, options?.onBroadcast);
}
