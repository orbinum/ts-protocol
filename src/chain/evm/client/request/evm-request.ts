import { evmRequestNullable } from './evm-request-nullable';

/** One JSON-RPC call to the EVM endpoint at `rpcUrl`, typed; throws on an HTTP or RPC error and on a `null` result. */
export async function evmRequest<T>(
    rpcUrl: string,
    method: string,
    params: unknown[] = []
): Promise<T> {
    const result = await evmRequestNullable<T>(rpcUrl, method, params);
    if (result === null) {
        throw new Error(`EVM RPC returned null result for method "${method}"`);
    }
    return result;
}
