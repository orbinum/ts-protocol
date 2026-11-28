/**
 * A field scalar as canonical 32-byte big-endian hex: `0x` and 64 zero-padded
 * characters.
 *
 * Scalars are compared as strings (a wallet finds its own note by its `ownerPk`), so
 * one scalar has exactly one spelling, and a value out of 32 unsigned bytes is
 * refused rather than padded or overflowed. Commitments and nullifiers travel
 * little-endian and use `commitmentHexOf` instead.
 */
export function scalarToHex(value: bigint): string {
    if (value < 0n || value >> 256n !== 0n) {
        throw new Error(`scalarToHex: value must fit in 32 unsigned bytes, got ${value}`);
    }
    return '0x' + value.toString(16).padStart(64, '0');
}
