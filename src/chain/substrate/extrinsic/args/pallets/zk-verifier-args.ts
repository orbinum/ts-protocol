import type { FieldGet } from '../../field-get';

/** `ZkVerifier` call args by name, for call `m` (lowercase); null for a call not known here. */
export function zkVerifierArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call === 'batchregisterverificationkeys') {
        const entries = get(0, 'entries');
        if (!Array.isArray(entries)) return { entries };
        return {
            entries: entries.map((e: Record<string, unknown>) => ({
                circuit_id: e['circuit_id'],
                version: e['version'],
                verification_key: e['verification_key'],
                set_active: e['set_active'],
            })),
        };
    }
    if (call === 'registerverificationkey') {
        return {
            circuit_id: get(0, 'circuit_id'),
            version: get(1, 'version'),
            verification_key: get(2, 'verification_key'),
        };
    }
    if (
        call === 'setactiveversion' ||
        call === 'removeverificationkey' ||
        call === 'retireversion' ||
        call === 'unretireversion'
    ) {
        return { circuit_id: get(0, 'circuit_id'), version: get(1, 'version') };
    }
    if (call === 'purgecircuit') return { circuit_id: get(0, 'circuit_id') };
    if (call === 'verifyproof') {
        return {
            circuit_id: get(0, 'circuit_id'),
            proof: get(1, 'proof'),
            public_inputs: get(2, 'public_inputs'),
        };
    }
    return null;
}
