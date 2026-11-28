import type { RawZkVerifierVkHash } from './raw-zk-verifier-vk-hash';

/**
 * A circuit's versions as `zkVerifier_*` sends them. The arrays are optional because
 * this is what a node SENT, not what the type system was promised: `request<T>()`
 * asserts the shape and validates nothing, and a runtime that omits one made the
 * mapper throw a bare TypeError.
 */
export type RawZkVerifierCircuitVersionInfo = {
    circuit_id: number;
    active_version: number;
    supported_versions?: number[];
    vk_hashes?: RawZkVerifierVkHash[];
};
