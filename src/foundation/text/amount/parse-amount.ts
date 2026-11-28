/**
 * A human decimal amount in its smallest unit, or null when it is not a positive
 * amount: the gate every amount crosses before it reaches a spend.
 *
 * Excess fraction digits are truncated, never rounded, so a spend never moves more
 * than was typed. Validated by shape rather than through `Number`, which loses
 * precision past 2^53 (about 9 ORB at 18 decimals).
 */
export function parseAmount(input: string, decimals: number): bigint | null {
    const trimmed = input.trim();
    if (!/^\d*\.?\d*$/.test(trimmed) || trimmed === '' || trimmed === '.') return null;
    const [intStr = '0', fracStr = ''] = trimmed.split('.');
    const frac = fracStr.slice(0, decimals).padEnd(decimals, '0');
    try {
        const planck = BigInt(intStr || '0') * 10n ** BigInt(decimals) + BigInt(frac || '0');
        return planck > 0n ? planck : null;
    } catch {
        return null;
    }
}
