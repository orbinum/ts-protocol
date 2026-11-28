import type { SubstrateClient } from '../../substrate/client';
import { getAllCircuitVersions, getCircuitVersionInfo } from './rpc';
import { allVerificationStats, proofSystem, verificationStats } from './storage';
import type { ZkVerificationStats, ZkVerifierCircuitVersionInfo } from './types';

/** The `ZkVerifier` pallet bound to one client: a facade over the functions of the same names. */
export class ZkVerifierModule {
    constructor(private readonly substrate: SubstrateClient) {}

    getAllCircuitVersions(): Promise<ZkVerifierCircuitVersionInfo[]> {
        return getAllCircuitVersions(this.substrate);
    }

    getCircuitVersionInfo(circuitId: number): Promise<ZkVerifierCircuitVersionInfo | null> {
        return getCircuitVersionInfo(this.substrate, circuitId);
    }

    verificationStats(circuitId: number, version: number): Promise<ZkVerificationStats | null> {
        return verificationStats(this.substrate, circuitId, version);
    }

    allVerificationStats(): Promise<
        { circuitId: number; version: number; stats: ZkVerificationStats }[]
    > {
        return allVerificationStats(this.substrate);
    }

    proofSystem(circuitId: number, version: number): Promise<string | null> {
        return proofSystem(this.substrate, circuitId, version);
    }
}
