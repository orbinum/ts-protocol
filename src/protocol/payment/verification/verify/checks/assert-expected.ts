import type { ExpectedPayment } from '../types';

const U32_MAX = 0xffff_ffffn;

/** Throws a `TypeError` on an expectation that cannot describe a payment: a wiring bug, not a payment to refuse. */
export function assertExpected(expected: ExpectedPayment): void {
    if (typeof expected?.value !== 'bigint' || expected.value <= 0n) {
        throw new TypeError(
            'payment verification: expected.value must be a bigint greater than zero'
        );
    }
    if (
        typeof expected.assetId !== 'bigint' ||
        expected.assetId < 0n ||
        expected.assetId > U32_MAX
    ) {
        throw new TypeError('payment verification: expected.assetId must be a u32 bigint');
    }
}
