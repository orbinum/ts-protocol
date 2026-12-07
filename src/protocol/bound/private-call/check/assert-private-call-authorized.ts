import type { PrivateCallAuthorized } from '../types';
import { assertPrivateCallRequest } from './assert-private-call-request';

/**
 * `assertPrivateCallRequest`, and a 65-byte signature. Whether it signs this spend,
 * the runtime checks against the spend's nullifier.
 */
export function assertPrivateCallAuthorized(
    call: PrivateCallAuthorized,
    where: string,
    amount?: bigint
): void {
    if (!call?.request || typeof call.request !== 'object') {
        throw new Error(`${where}: expected a request and its signature`);
    }
    assertPrivateCallRequest(call.request, `${where}.request`, amount);
    if (!(call.signature instanceof Uint8Array) || call.signature.length !== 65) {
        throw new Error(`${where}.signature: expected 65 bytes`);
    }
}
