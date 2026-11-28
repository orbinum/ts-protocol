/** A payload field as a bigint when it is `0x` hex of at most 256 bits; null otherwise. */
export function readHexField(value: unknown): bigint | null {
    return typeof value === 'string' && /^0x[0-9a-fA-F]{1,64}$/.test(value) ? BigInt(value) : null;
}
