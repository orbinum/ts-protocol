const U128_MAX = (1n << 128n) - 1n;

/** Throws, naming `field`, unless `value` is a bigint in 1..2^128-1. */
export function assertPositiveU128(value: bigint, field: string): void {
    if (typeof value !== 'bigint' || value <= 0n || value > U128_MAX) {
        throw new Error(`${field}: expected 1..2^128-1, got ${value}`);
    }
}
