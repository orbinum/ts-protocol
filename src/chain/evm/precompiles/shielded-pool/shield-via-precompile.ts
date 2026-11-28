import type { ShieldParams } from '../../../pallet/shielded-pool/types/index';
import { PRECOMPILE_ADDR } from '../addresses';
import type { EvmSigner } from '../types';
import { buildShieldCalldata } from './build-shield-calldata';

/**
 * Deposits into the shielded pool from a payable EVM transaction, signed and submitted
 * by `signer`; resolves to the tx hash. The amount rides as `msg.value` so EVM wallets
 * show the right figure; the precompile then dispatches `shield` with its OWN account
 * as origin, so funds flow caller to precompile to pool without a double deduction,
 * and the `Shielded` event's `depositor` is the precompile's account.
 */
export function shieldViaPrecompile(params: ShieldParams, signer: EvmSigner): Promise<string> {
    return signer({
        to: PRECOMPILE_ADDR.SHIELDED_POOL,
        data: buildShieldCalldata(params),
        value: params.amount,
    });
}
