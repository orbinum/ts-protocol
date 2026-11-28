import { postJsonWithRetry } from '../../../rpc/http';
import type { JsonRpcResponse } from './json-rpc-response';

/**
 * One JSON-RPC call to the EVM endpoint at `rpcUrl` whose `null` result is a valid
 * answer (a receipt not mined yet, a transaction the node no longer knows). Throws on
 * an HTTP or RPC error.
 */
export async function evmRequestNullable<T>(
    rpcUrl: string,
    method: string,
    params: unknown[] = []
): Promise<T | null> {
    const res = await postJsonWithRetry(
        rpcUrl,
        JSON.stringify({ id: 1, jsonrpc: '2.0', method, params })
    );
    if (!res.ok) throw new Error(`EVM HTTP ${res.status}: ${res.statusText}`);
    const json = (await res.json()) as JsonRpcResponse<T>;
    if (json.error) {
        throw new Error(`EVM RPC [${json.error.code}]: ${json.error.message}`);
    }
    return json.result ?? null;
}
