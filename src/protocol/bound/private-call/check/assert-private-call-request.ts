import { assertFieldKey } from '../../fields';
import type { PrivateCallRequest } from '../types';
import { assertPrivateCallTerms } from './assert-private-call-terms';

/** `assertPrivateCallTerms`, and the minted note's key and blinding. */
export function assertPrivateCallRequest(
    request: PrivateCallRequest,
    where: string,
    amount?: bigint
): void {
    assertPrivateCallTerms(request, where, amount);
    assertFieldKey(request.ownerPk, `${where}.ownerPk`);
    assertFieldKey(request.blinding, `${where}.blinding`);
}
