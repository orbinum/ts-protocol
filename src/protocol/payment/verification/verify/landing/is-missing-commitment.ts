import { isServerBusyError } from '../../../../node-errors';

/**
 * Whether a lookup error says "no such commitment". Only that wording counts: a busy
 * node, a missing method or a dropped connection could not answer, which never
 * proves an order unpaid.
 */
export function isMissingCommitment(error: unknown): boolean {
    if (isServerBusyError(error)) return false;
    const message = error instanceof Error ? error.message : String(error);
    if (/method not found|unknown method|not connected|timeout/i.test(message)) return false;
    return /commitment not found|no merkle proof|no merkle leaf/i.test(message);
}
