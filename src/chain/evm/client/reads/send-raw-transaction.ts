import type { RpcRequester } from '../../../rpc';

/** Submits a signed raw transaction; resolves to its hash. */
export function sendRawTransaction(evm: RpcRequester, signedHex: string): Promise<string> {
    return evm.request<string>('eth_sendRawTransaction', [signedHex]);
}
