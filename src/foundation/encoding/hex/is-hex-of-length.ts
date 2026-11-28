/**
 * Whether `value` is a `0x`-prefixed hex string of exactly `byteLen` bytes.
 *
 * A total predicate for values that crossed a trust boundary (a decoded slip, an
 * indexer response, a pasted string): it answers instead of throwing, so the caller
 * can drop the value. Use `fromHex` when a throw is the right answer.
 */
export function isHexOfLength(value: unknown, byteLen: number): value is string {
    return typeof value === 'string' && new RegExp(`^0x[0-9a-fA-F]{${byteLen * 2}}$`).test(value);
}
