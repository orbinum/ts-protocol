import type { ExpectedPayment } from '../types';

/** Why a payment that is the recipient's does not pay `expected`, or null when it does. */
export function mismatch(
    payment: { value: bigint; assetId: bigint },
    expected: ExpectedPayment
): 'wrong-asset' | 'wrong-amount' | null {
    if (payment.assetId !== expected.assetId) return 'wrong-asset';
    if (payment.value !== expected.value) return 'wrong-amount';
    return null;
}
