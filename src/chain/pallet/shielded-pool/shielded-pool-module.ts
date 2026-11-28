import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import type { SubmitOptions } from '../../tx';
import { boundSpend, claimFees, privateTransfer, shield, shieldBatch, unshield } from './calls';
import {
    readIsKnownRoot,
    readLeaf,
    readMinSpendFee,
    readPendingFees,
    readTaggedMemosFromLeaf,
    readTreeSize,
} from './storage';
import type {
    BoundSpendParams,
    ClaimFeesParams,
    PrivateTransferParams,
    ShieldBatchParams,
    ShieldParams,
    UnshieldParams,
} from './types';

/**
 * The shielded pool bound to one client: a facade over the calls and the reads.
 * Transactions are built through polkadot-api's UnsafeApi (metadata-driven), so the node
 * must be reachable on first use. Spends (`privateTransfer`, `unshield`, `boundSpend`)
 * are never signed: the runtime accepts them only unsigned, so no account is linked to a
 * spend's nullifiers.
 */
export class ShieldedPoolModule {
    constructor(private readonly substrate: SubstrateClient) {}

    shield(
        params: ShieldParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return shield(this.substrate, params, signer, options);
    }

    unshield(params: UnshieldParams, options?: SubmitOptions): Promise<TxResult> {
        return unshield(this.substrate, params, options);
    }

    boundSpend(params: BoundSpendParams, options?: SubmitOptions): Promise<TxResult> {
        return boundSpend(this.substrate, params, options);
    }

    privateTransfer(params: PrivateTransferParams, options?: SubmitOptions): Promise<TxResult> {
        return privateTransfer(this.substrate, params, options);
    }

    shieldBatch(
        params: ShieldBatchParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return shieldBatch(this.substrate, params, signer, options);
    }

    claimFees(
        params: ClaimFeesParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return claimFees(this.substrate, params, signer, options);
    }

    pendingFees(account: string, assetId: number): Promise<bigint> {
        return readPendingFees(this.substrate, account, assetId);
    }

    minSpendFee(): Promise<bigint> {
        return readMinSpendFee(this.substrate);
    }

    isKnownRoot(
        root: string,
        options: { minBlocksLeft?: number | undefined } = {}
    ): Promise<boolean> {
        return readIsKnownRoot(this.substrate, root, options.minBlocksLeft ?? 0);
    }

    treeSize(): Promise<number> {
        return readTreeSize(this.substrate);
    }

    taggedMemosFromLeaf(): Promise<number | null> {
        return readTaggedMemosFromLeaf(this.substrate);
    }

    leaf(index: number): Promise<string | null> {
        return readLeaf(this.substrate, index);
    }
}
