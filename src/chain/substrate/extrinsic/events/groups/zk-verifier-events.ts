import type { FieldGet } from '../../field-get';

/** zk-verifier event data by name, for event `e` (lowercase, no underscores); null for another. */
export function zkVerifierEvents(e: string, get: FieldGet): Record<string, unknown> | null {
    if (
        e === 'verificationkeyregistered' ||
        e === 'activeversionset' ||
        e === 'verificationkeyremoved' ||
        e === 'versionretired' ||
        e === 'versionunretired' ||
        e === 'proofverified' ||
        e === 'proofverificationfailed'
    ) {
        return { circuit_id: get(0, 'circuit_id'), version: get(1, 'version') };
    }
    if (e === 'circuitpurged')
        return { circuit_id: get(0, 'circuit_id'), removed: get(1, 'removed') };
    if (e === 'batchverificationkeysregistered') return { count: get(0, 'count') };
    return null;
}
