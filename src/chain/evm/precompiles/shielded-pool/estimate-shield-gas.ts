import type { ShieldParams } from '../../../pallet/shielded-pool/types/index';
import type { EvmClient } from '../../client';
import { PRECOMPILE_ADDR } from '../addresses';
import { buildShieldCalldata } from './build-shield-calldata';

/**
 * Gas for a precompile `shield` from `from`, which must be the real sender: the
 * precompile resolves it to an AccountId32, so estimating from another address
 * measures another call. `value` is sent too: `shield` is payable and refuses a zero
 * `msg.value`, so an estimate without it reverts every time.
 */
export function estimateShieldGas(
    evm: Pick<EvmClient, 'estimateGas'>,
    params: ShieldParams,
    from: string
): Promise<bigint> {
    return evm.estimateGas({
        from,
        to: PRECOMPILE_ADDR.SHIELDED_POOL,
        data: buildShieldCalldata(params),
        value: `0x${params.amount.toString(16)}`,
    });
}
