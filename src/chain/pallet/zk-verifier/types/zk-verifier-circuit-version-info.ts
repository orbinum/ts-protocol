import type { ZkVerifierVkHash } from './zk-verifier-vk-hash';

/**
 * One circuit's versions as the chain reports them. `supportedVersions` excludes
 * retired versions, whose keys may still be stored.
 */
export type ZkVerifierCircuitVersionInfo = {
    circuitId: number;
    activeVersion: number;
    supportedVersions: number[];
    vkHashes: ZkVerifierVkHash[];
};
