import type { ShieldParams } from '../../../pallet/shielded-pool/types/index';
import type { EvmClient } from '../../client';
import type { EvmSigner } from '../types';
import { estimateShieldGas } from './estimate-shield-gas';
import { shieldViaPrecompile } from './shield-via-precompile';

/**
 * The `ShieldedPoolPrecompile` at `0x…0801`, bound to one EVM client: a facade over
 * `shieldViaPrecompile` and `estimateShieldGas`. Only `shield` is live, so an EVM-only
 * user can shield without a Polkadot extension; spends are accepted only as unsigned
 * Substrate extrinsics.
 */
export class ShieldedPoolPrecompile {
    constructor(private readonly evm: EvmClient) {}

    shield(params: ShieldParams, signer: EvmSigner): Promise<string> {
        return shieldViaPrecompile(params, signer);
    }

    estimateShieldGas(params: ShieldParams, from: string): Promise<bigint> {
        return estimateShieldGas(this.evm, params, from);
    }
}
