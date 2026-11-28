import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/** The proof system (`Groth16`…) `circuitId` version `version`'s key is for, or null when there is no such key. */
export async function proofSystem(
    substrate: SubstrateClient,
    circuitId: number,
    version: number
): Promise<string | null> {
    const storage = substrate.unsafe as unknown as ZkVerifierStorage;
    const info = await storage.query.ZkVerifier.VerificationKeys.getValue(circuitId, version, {
        at: 'best',
    });
    return info?.system.type ?? null;
}
