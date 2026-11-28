import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { signAndSubmitTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import { stakingTx } from './staking-tx';

/** Signs and submits `pallet.call` with `args`, tracked by the client. */
export function submitStakingCall(
    substrate: SubstrateClient,
    pallet: string,
    call: string,
    args: Record<string, unknown>,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return substrate.trackTx(
        signAndSubmitTx(stakingTx(substrate, pallet, call, args), signer, options)
    );
}
