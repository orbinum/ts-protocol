import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import type { SubmitOptions } from '../../tx';
import type { AccountBalance } from './account-balance';
import { getAccountBalance } from './get-account-balance';
import { transferKeepAlive } from './transfer-keep-alive';

/** The `Balances` pallet bound to one client: a facade over `getAccountBalance` and `transferKeepAlive`. */
export class BalancesModule {
    constructor(private readonly substrate: SubstrateClient) {}

    account(account: string): Promise<AccountBalance> {
        return getAccountBalance(this.substrate, account);
    }

    transferKeepAlive(
        dest: string,
        value: bigint,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return transferKeepAlive(this.substrate, dest, value, signer, options);
    }
}
