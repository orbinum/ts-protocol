import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { signAndSubmitTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import type { ShieldBatchParams } from '../../types';
import { shieldBatchCallArgs } from '../args';
import { poolTx } from './pool-tx';

/** Deposits up to 20 notes in one signed extrinsic (`shieldedPool.shieldBatch`). */
export async function shieldBatch(
    substrate: SubstrateClient,
    params: ShieldBatchParams,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'shield_batch', shieldBatchCallArgs(params));
    return substrate.trackTx(signAndSubmitTx(tx, signer, options));
}
