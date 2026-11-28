import { CryptoPrecompiles, EvmClient, EvmExplorer, ShieldedPoolPrecompile } from '../../evm';
import { BalancesModule } from '../../pallet/balances';
import { IsmpModule } from '../../pallet/ismp';
import { ShieldedPoolModule } from '../../pallet/shielded-pool';
import { StakingModule } from '../../pallet/staking/direct';
import { NominationPoolsModule } from '../../pallet/staking/pools';
import { PrivateStakingModule } from '../../pallet/staking/private';
import { ZkVerifierModule } from '../../pallet/zk-verifier';
import { ChainModule, PrivacyModule } from '../../rpc';
import type { SubstrateClient } from '../../substrate/client';
import type { OrbinumClientConfig } from '../types';
import { openSubstrate } from './open-substrate';

/**
 * One connection to an Orbinum node, with every protocol module hanging off it.
 * Built once and held: the modules share one transport, so a second client means a
 * second WebSocket and two views of chain state that can disagree; an application that
 * manages its own PAPI connection passes it as `papi`. It has no heartbeat and no
 * reconnection (a dropped connection surfaces only as failing requests), so anything
 * long-lived prefers `OrbinumClientProvider`. `substrate` is the shared transport, for
 * RPC this SDK does not wrap. `evm`, `evmExplorer` and the whole `precompiles` group
 * (the shielded-pool precompile at `0x0801`, to shield from an EVM wallet, and the
 * cryptographic ones) are null when `evmRpc` was not configured, so a caller checks
 * once; spends are not reachable there, they go unsigned through `shieldedPool`.
 * `zkVerifier` gives the chain's circuit versions and key hashes, over which a custody
 * host composes its circuit-version resolver; `ismp` is read-only, dispatching being a
 * root-only extrinsic here. `connect` throws when the node does not answer in time or
 * runs a runtime older than `MIN_SPEC_VERSION`; `destroy` leaves an adopted `papi`
 * client running, since it belongs to the caller.
 *
 *     const client = await OrbinumClient.connect({ substrateWs: 'ws://localhost:9944' });
 *     const stats = await client.privacy.getPoolStats();
 *     client.destroy();
 */
export class OrbinumClient {
    readonly substrate: SubstrateClient;
    readonly evm: EvmClient | null;
    readonly evmExplorer: EvmExplorer | null;
    readonly shieldedPool: ShieldedPoolModule;
    readonly balances: BalancesModule;
    readonly staking: StakingModule;
    readonly pools: NominationPoolsModule;
    readonly privateStaking: PrivateStakingModule;
    readonly privacy: PrivacyModule;
    readonly chain: ChainModule;
    readonly zkVerifier: ZkVerifierModule;
    readonly ismp: IsmpModule;
    readonly precompiles: {
        shieldedPool: ShieldedPoolPrecompile;
        crypto: CryptoPrecompiles;
    } | null;

    private constructor(substrate: SubstrateClient, evm: EvmClient | null) {
        this.substrate = substrate;
        this.evm = evm;
        this.evmExplorer = evm ? new EvmExplorer(evm) : null;
        this.shieldedPool = new ShieldedPoolModule(substrate);
        this.balances = new BalancesModule(substrate);
        this.staking = new StakingModule(substrate);
        this.pools = new NominationPoolsModule(substrate);
        this.privateStaking = new PrivateStakingModule(substrate);
        this.privacy = new PrivacyModule(substrate);
        this.chain = new ChainModule(substrate);
        this.zkVerifier = new ZkVerifierModule(substrate);
        this.ismp = new IsmpModule(substrate);
        this.precompiles = evm
            ? {
                  shieldedPool: new ShieldedPoolPrecompile(evm),
                  crypto: new CryptoPrecompiles(evm),
              }
            : null;
    }

    static async connect(config: OrbinumClientConfig): Promise<OrbinumClient> {
        const substrate = await openSubstrate(config);
        const evm = config.evmRpc ? new EvmClient(config.evmRpc, config.evmRpcPeer) : null;
        return new OrbinumClient(substrate, evm);
    }

    destroy(): void {
        this.substrate.destroy();
    }
}
