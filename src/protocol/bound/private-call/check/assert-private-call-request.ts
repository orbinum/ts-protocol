import { isEvmAddress } from '../../../../foundation/address/evm';
import { assertFieldKey } from '../../fields';
import type { PrivateCallRequest } from '../types';
import { assertPrivateCallTerms } from './assert-private-call-terms';

/** `assertPrivateCallTerms`, the call account, and the minted note's key and blinding. */
export function assertPrivateCallRequest(
    request: PrivateCallRequest,
    where: string,
    amount?: bigint
): void {
    assertPrivateCallTerms(request, where, amount);
    if (typeof request.account !== 'string' || !isEvmAddress(request.account)) {
        throw new Error(`${where}.account: expected a 20-byte 0x address`);
    }
    assertFieldKey(request.ownerPk, `${where}.ownerPk`);
    assertFieldKey(request.blinding, `${where}.blinding`);
}
