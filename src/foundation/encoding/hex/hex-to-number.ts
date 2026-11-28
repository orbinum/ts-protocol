/**
 * A JSON-RPC hex quantity as a number. The `0x` prefix is optional and matched in
 * either case.
 *
 * Throws rather than answering `NaN` or a wrong value: a bare `parseInt` reads
 * `"0x12zz"` as 18, and a quantity past 2^53 would lose precision silently.
 */
export function hexToNumber(hex: string): number {
    const clean = /^0x/i.test(hex) ? hex.slice(2) : hex;
    if (!/^[0-9a-fA-F]+$/.test(clean)) {
        throw new Error(`Invalid hex quantity: "${hex}"`);
    }
    const value = Number(BigInt('0x' + clean));
    if (!Number.isSafeInteger(value)) {
        throw new Error(`Hex quantity exceeds safe integer range: "${hex}"`);
    }
    return value;
}
