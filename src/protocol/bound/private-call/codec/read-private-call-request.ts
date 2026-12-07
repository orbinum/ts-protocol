import { toHex } from '../../../../foundation/encoding';
import { readAmount, readBytes, readInteger, readStruct } from '../../fields';
import type { PrivateCallRequest, PrivateCallStep } from '../types';

/** The request from its decoded form, or null; not checked. */
export function readPrivateCallRequest(raw: unknown): PrivateCallRequest | null {
    const body = readStruct(raw);
    const rawSteps = body['steps'];
    if (!Array.isArray(rawSteps)) return null;
    const steps: PrivateCallStep[] = [];
    for (const rawStep of rawSteps) {
        const s = readStruct(rawStep);
        const target = readBytes(s['target'], 20);
        const input = readBytes(s['input']);
        const value = readAmount(s['value']);
        if (!target || !input || value === null) return null;
        steps.push({ target: toHex(target), input, value });
    }
    const account = readBytes(body['account'], 20);
    const gasLimit = readAmount(body['gas_limit']);
    const minReturn = readAmount(body['min_return']);
    const ownerPk = readBytes(body['owner_pk'], 32);
    const blinding = readBytes(body['blinding'], 32);
    const deadline = readInteger(body['deadline']);
    if (
        !account ||
        gasLimit === null ||
        minReturn === null ||
        !ownerPk ||
        !blinding ||
        deadline === null
    ) {
        return null;
    }
    return { account: toHex(account), deadline, gasLimit, steps, minReturn, ownerPk, blinding };
}
