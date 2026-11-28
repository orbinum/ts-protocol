import type { JsonRpcCall } from '../../rpc/http';
import {
    estimateEvmGas,
    evmCall,
    getEvmBalance,
    getEvmBlockNumber,
    getEvmChainId,
    getEvmGasPrice,
    getEvmTransactionCount,
    sendRawTransaction,
} from './reads';
import type { EvmGasEstimateParams } from './evm-gas-estimate-params';
import { waitForReceipt } from './receipt';
import { evmBatchRequest, evmRequest, evmRequestNullable } from './request';

/**
 * Stateless HTTP JSON-RPC client for the Orbinum EVM endpoint, per the standard
 * Ethereum JSON-RPC: a facade over the functions it calls. `rpcUrl` is the endpoint
 * (e.g. `http://localhost:9933`); `peerRpcUrl`, optional, a second one used only to
 * tell a genuinely pending transaction from one stranded on `rpcUrl` alone
 * (`waitForReceipt`).
 */
export class EvmClient {
    constructor(
        private readonly rpcUrl: string,
        private readonly peerRpcUrl?: string
    ) {}

    request<T>(method: string, params: unknown[] = []): Promise<T> {
        return evmRequest<T>(this.rpcUrl, method, params);
    }

    batchRequest<T extends unknown[]>(calls: JsonRpcCall[]): Promise<T> {
        return evmBatchRequest<T>(this.rpcUrl, calls);
    }

    getBalance(address: string): Promise<bigint> {
        return getEvmBalance(this, address);
    }

    getBlockNumber(): Promise<number> {
        return getEvmBlockNumber(this);
    }

    getChainId(): Promise<number> {
        return getEvmChainId(this);
    }

    getTransactionCount(address: string): Promise<number> {
        return getEvmTransactionCount(this, address);
    }

    getGasPrice(bumpPercent = 25): Promise<bigint> {
        return getEvmGasPrice(this, bumpPercent);
    }

    sendRawTransaction(signedHex: string): Promise<string> {
        return sendRawTransaction(this, signedHex);
    }

    call(to: string, data: string, from?: string): Promise<string> {
        return evmCall(this, to, data, from);
    }

    estimateGas(params: EvmGasEstimateParams): Promise<bigint> {
        return estimateEvmGas(this, params);
    }

    getTransactionReceipt(txHash: string): Promise<Record<string, unknown> | null> {
        return evmRequestNullable(this.rpcUrl, 'eth_getTransactionReceipt', [txHash]);
    }

    getTransactionByHash(txHash: string): Promise<Record<string, unknown> | null> {
        return evmRequestNullable(this.rpcUrl, 'eth_getTransactionByHash', [txHash]);
    }

    waitForReceipt(
        txHash: string,
        intervalMs = 500,
        timeoutMs = 60_000
    ): Promise<Record<string, unknown>> {
        return waitForReceipt(this, txHash, { intervalMs, timeoutMs, peerRpcUrl: this.peerRpcUrl });
    }
}
