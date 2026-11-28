import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerificationStats } from '../types';
import { toVerificationStats } from './to-verification-stats';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/** Every key's verification counts at the best block, by circuit and version (keys since removed too). */
export async function allVerificationStats(
    substrate: SubstrateClient
): Promise<{ circuitId: number; version: number; stats: ZkVerificationStats }[]> {
    const storage = substrate.unsafe as unknown as ZkVerifierStorage;
    const entries = await storage.query.ZkVerifier.VerificationStats.getEntries({ at: 'best' });
    return entries.map(({ keyArgs: [circuitId, version], value }) => ({
        circuitId,
        version,
        stats: toVerificationStats(value),
    }));
}
