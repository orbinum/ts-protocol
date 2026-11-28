import type { RawZkVerifierCircuitVersionInfo, ZkVerifierCircuitVersionInfo } from '../types';

/** A circuit's versions camelCased; a list the node omitted reads as empty. */
export function mapCircuitVersionInfo(
    raw: RawZkVerifierCircuitVersionInfo
): ZkVerifierCircuitVersionInfo {
    return {
        circuitId: raw.circuit_id,
        activeVersion: raw.active_version,
        supportedVersions: raw.supported_versions ?? [],
        vkHashes: (raw.vk_hashes ?? []).map((vk) => ({ version: vk.version, vkHash: vk.vk_hash })),
    };
}
