import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerificationStats } from '../types';
import { toVerificationStats } from './to-verification-stats';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/** How many proofs `circuitId` version `version`'s key checked at the best block, or null if it checked none. */
export async function verificationStats(
    substrate: SubstrateClient,
    circuitId: number,
    version: number
): Promise<ZkVerificationStats | null> {
    const storage = substrate.unsafe as unknown as ZkVerifierStorage;
    const raw = await storage.query.ZkVerifier.VerificationStats.getValue(circuitId, version, {
        at: 'best',
    });
    return raw ? toVerificationStats(raw) : null;
}
