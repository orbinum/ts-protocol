import type { RpcRequester } from '../../../rpc';
import type { RawZkVerifierCircuitVersionInfo, ZkVerifierCircuitVersionInfo } from '../types';
import { mapCircuitVersionInfo } from './map-circuit-version-info';

/** Version info for every registered circuit. */
export async function getAllCircuitVersions(
    node: RpcRequester
): Promise<ZkVerifierCircuitVersionInfo[]> {
    const raw = await node.request<RawZkVerifierCircuitVersionInfo[]>(
        'zkVerifier_getAllCircuitVersions',
        []
    );
    return raw.map(mapCircuitVersionInfo);
}
