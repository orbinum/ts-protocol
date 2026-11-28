import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { submitBareTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import type { UnshieldParams } from '../../types';
import { unshieldCallArgs } from '../args';
import { poolTx } from './pool-tx';

/**
 * Withdraws from the shielded pool to a public address (`shieldedPool.unshield`).
 * Always submitted UNSIGNED: the fee is a public input of the proof, and the runtime
 * refuses a signed spend with `BadOrigin`; the fee is credited to the block author's
 * validator account (`FeeCredited`). Of `options`, only `onBroadcast` applies: an
 * unsigned extrinsic has no signed extensions.
 */
export async function unshield(
    substrate: SubstrateClient,
    params: UnshieldParams,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'unshield', unshieldCallArgs(params));
    return submitBareTx(tx, substrate, options?.onBroadcast);
}
