import type { RpcRequester } from '../../../rpc';
import type { RawZkVerifierCircuitVersionInfo, ZkVerifierCircuitVersionInfo } from '../types';
import { mapCircuitVersionInfo } from './map-circuit-version-info';

/** Version info for one circuit, or null when it is not registered. */
export async function getCircuitVersionInfo(
    node: RpcRequester,
    circuitId: number
): Promise<ZkVerifierCircuitVersionInfo | null> {
    const raw = await node.request<RawZkVerifierCircuitVersionInfo | null>(
        'zkVerifier_getCircuitVersionInfo',
        [circuitId]
    );
    return raw ? mapCircuitVersionInfo(raw) : null;
}
