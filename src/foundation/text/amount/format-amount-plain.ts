/**
 * An amount as a plain decimal with no grouping, so it round-trips through
 * `parseAmount` and a numeric input. `formatBalance` is the one for reading.
 */
export function formatAmountPlain(raw: bigint, decimals: number): string {
    const base = 10n ** BigInt(decimals);
    const int = raw / base;
    const frac = (raw % base).toString().padStart(decimals, '0').replace(/0+$/, '');
    return frac ? `${int}.${frac}` : int.toString();
}
