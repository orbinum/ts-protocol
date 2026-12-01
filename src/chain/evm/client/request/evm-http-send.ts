import { postJsonWithRetry } from '../../../rpc/http';
import type { EvmSend } from './evm-send';
import type { JsonRpcResponse } from './json-rpc-response';

/** The `EvmSend` that posts each call to the HTTP EVM endpoint at `rpcUrl`; throws on an HTTP or RPC error. */
export function evmHttpSend(rpcUrl: string): EvmSend {
    return async (method, params) => {
        const res = await postJsonWithRetry(
            rpcUrl,
            JSON.stringify({ id: 1, jsonrpc: '2.0', method, params })
        );
        if (!res.ok) throw new Error(`EVM HTTP ${res.status}: ${res.statusText}`);
        const json = (await res.json()) as JsonRpcResponse<unknown>;
        if (json.error) {
            throw new Error(`EVM RPC [${json.error.code}]: ${json.error.message}`);
        }
        return json.result;
    };
}
