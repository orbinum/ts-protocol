import type { SubstrateClient } from '../../substrate/client';
import { toSs58 } from '../staking/storage/reads';
import type { AccountBalance } from './account-balance';

type Num = bigint | number | string;
type RawAccount = {
    nonce: number;
    data: { free: Num; reserved: Num; frozen?: Num; misc_frozen?: Num; fee_frozen?: Num };
};

/** `account`'s balance and nonce at the best block (zeros for an account never seen). */
export async function getAccountBalance(
    substrate: SubstrateClient,
    account: string
): Promise<AccountBalance> {
    const who = toSs58(account, 'balances.account');
    const query = (
        substrate.unsafe as unknown as {
            query: {
                System: {
                    Account: { getValue(who: string, at: { at: 'best' }): Promise<RawAccount> };
                };
            };
        }
    ).query;
    const { nonce, data } = await query.System.Account.getValue(who, { at: 'best' });
    const frozen = data.frozen ?? data.misc_frozen ?? 0;
    return {
        free: BigInt(data.free),
        reserved: BigInt(data.reserved),
        frozen: BigInt(frozen),
        nonce,
    };
}
