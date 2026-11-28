import type { RpcRequester } from '../types';

/** The current Merkle tree root. */
export function getMerkleRoot(node: RpcRequester): Promise<string> {
    return node.request<string>('privacy_getMerkleRoot', []);
}
