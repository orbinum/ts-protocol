import { Binary, type PolkadotClient, type TxFinalizedPayload } from 'polkadot-api';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { assertNotSignedSpend } from '../../pallet/shielded-pool/calls/unsignedOnly';
import { jsonRpcBatch, wsUrlToHttp } from '../../rpc/http';
import type { JsonRpcCall } from '../../rpc/http';
import { getBlock } from '../blocks';
import { RuntimeDecoders } from '../decoders';
import type { DynamicBuilder, ExtrinsicDecoder } from '../decoders';
import { queryBlockEvents } from '../events';
import {
    getBlockHash,
    getChainInfo,
    getGenesisHash,
    getHealth,
    getNodeVersion,
} from '../node-info';
import type { BlockInfo, ChainInfo, EventRecord, SystemHealth } from '../types';
import { connectPapi } from './connect-papi';
import type { SubstrateConnectOptions } from './substrate-connect-options';

/**
 * A polkadot-api (PAPI) client, wrapped: raw JSON-RPC (Orbinum's custom `privacy_*`,
 * `zkVerifier_*`, `ismp_*`…), HTTP batches, block and event reads decoded under each
 * block's runtime, untyped transaction building and submission. A facade over the
 * functions it calls. `connect` opens a WebSocket client this instance owns; `adopt`
 * wraps one the caller already has (a dapp's own connection, a test mock), which
 * `destroy` then leaves running, and which has an HTTP endpoint for `batchRequest`
 * only if one is passed. `hasInflightTx` is true while a submit tracked by `trackTx`
 * (this class's promise-based submits and every pallet module's) awaits finalization,
 * so a connection manager can defer destroying the client: killing the socket
 * mid-submit rejects a tx that may still land. A bare `submitAndWatch` is not tracked,
 * and `signAndSubmit` refuses a shielded-pool spend.
 */
export class SubstrateClient {
    private constructor(
        private readonly _papi: PolkadotClient,
        private readonly _httpUrl: string | null,
        private readonly _owned: boolean
    ) {}

    private readonly _decoders = new RuntimeDecoders(
        (method, params) => this.request(method, params),
        () => this._papi.getMetadata('best')
    );
    private _inflightTxCount = 0;

    static async connect(
        wsUrl: string,
        timeoutMs = 15_000,
        options: SubstrateConnectOptions = {}
    ): Promise<SubstrateClient> {
        return new SubstrateClient(
            await connectPapi(wsUrl, timeoutMs, options),
            wsUrlToHttp(wsUrl),
            true
        );
    }

    static adopt(papi: PolkadotClient, httpUrl?: string): SubstrateClient {
        return new SubstrateClient(papi, httpUrl ?? null, false);
    }

    get hasInflightTx(): boolean {
        return this._inflightTxCount > 0;
    }

    async trackTx<T>(p: Promise<T>): Promise<T> {
        this._inflightTxCount++;
        try {
            return await p;
        } finally {
            this._inflightTxCount--;
        }
    }

    async request<T>(method: string, params: unknown[] = []): Promise<T> {
        return this._papi._request<T, unknown[]>(method, params);
    }

    async batchRequest<T extends unknown[]>(calls: JsonRpcCall[]): Promise<T> {
        if (!this._httpUrl) {
            throw new Error(
                'batchRequest needs an HTTP RPC endpoint; pass one to SubstrateClient.adopt()'
            );
        }
        return jsonRpcBatch<T>(this._httpUrl, calls);
    }

    getChainInfo(): Promise<ChainInfo> {
        return getChainInfo(this);
    }

    getHealth(): Promise<SystemHealth> {
        return getHealth(this);
    }

    getNodeVersion(): Promise<string> {
        return getNodeVersion(this);
    }

    getGenesisHash(): Promise<string> {
        return getGenesisHash(this);
    }

    getBlockHash(blockNumber: number): Promise<string | null> {
        return getBlockHash(this, blockNumber);
    }

    getBlock(hashOrNumber: string | number): Promise<BlockInfo | null> {
        return getBlock(this, hashOrNumber);
    }

    queryBlockEvents(blockHash: string): Promise<EventRecord[] | null> {
        return queryBlockEvents(this, blockHash);
    }

    get polkadotClient(): PolkadotClient {
        return this._papi;
    }

    get blocks$(): PolkadotClient['blocks$'] {
        return this._papi.blocks$;
    }

    getBlockHeader(
        ...args: Parameters<PolkadotClient['getBlockHeader']>
    ): ReturnType<PolkadotClient['getBlockHeader']> {
        return this._papi.getBlockHeader(...args);
    }

    get unsafe() {
        return this._papi.getUnsafeApi();
    }

    async txFromCallData(callData: Uint8Array) {
        return this._papi.getUnsafeApi().txFromCallData(callData);
    }

    async submit(signedHex: string): Promise<TxFinalizedPayload> {
        return this.trackTx(this._papi.submit(Binary.fromHex(signedHex)));
    }

    submitAndWatch(signedHex: string): ReturnType<PolkadotClient['submitAndWatch']> {
        return this._papi.submitAndWatch(Binary.fromHex(signedHex));
    }

    async submitUnsignedAndWatch(bareTx: Uint8Array): Promise<TxFinalizedPayload> {
        return this.trackTx(this._papi.submit(bareTx));
    }

    async signAndSubmit(
        callData: Uint8Array,
        signer: SubstrateSigner
    ): Promise<TxFinalizedPayload> {
        const tx = await this.txFromCallData(callData);
        assertNotSignedSpend(tx);
        return this.trackTx(tx.createAndSubmit(signer));
    }

    destroy(): void {
        if (this._owned) this._papi.destroy();
    }

    async getDynamicBuilder(blockHash?: string): Promise<DynamicBuilder> {
        return this._decoders.builder(blockHash);
    }

    async getExtrinsicDecoder(blockHash?: string): Promise<ExtrinsicDecoder> {
        return this._decoders.extrinsic(blockHash);
    }
}
