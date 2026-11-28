import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { submitBareTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import type { PrivateTransferParams } from '../../types';
import { privateTransferCallArgs } from '../args';
import { poolTx } from './pool-tx';

/**
 * A private transfer between notes (`shieldedPool.privateTransfer`). Always submitted
 * UNSIGNED, like `unshield`: the fee is a public input of the proof and is credited to
 * the block author's validator account.
 */
export async function privateTransfer(
    substrate: SubstrateClient,
    params: PrivateTransferParams,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'private_transfer', privateTransferCallArgs(params));
    return submitBareTx(tx, substrate, options?.onBroadcast);
}
