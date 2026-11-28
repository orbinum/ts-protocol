import {
    bigintFormatUnits,
    isBigIntLikeInteger,
    isCanonicalDecimal,
    normalizeDecimalForDisplay,
} from '../decimal';
import type { FormatOptions } from './format-options';

/**
 * A raw on-chain amount for people: thousands grouped with commas, a dot for the
 * decimal point, trailing zeros trimmed, and the symbol appended.
 *
 * Takes a bigint, a decimal or `0x` integer string, an already-decimal string, or a
 * number that spells one of those. Bigint arithmetic only, so nothing past 2^53 loses
 * precision. Anything else (grouped digits, scientific notation, a leading `+`) and
 * `null` render as zero: a balance nobody can explain is worse than a visible zero.
 */
export function formatBalance(
    raw: string | bigint | number | null | undefined,
    options: FormatOptions = {}
): string {
    const { decimals = 18, symbol = 'ORB', showSymbol = true, precision = 6 } = options;
    const zero = showSymbol ? `0 ${symbol}` : '0';
    if (raw === null || raw === undefined) return zero;
    if (typeof raw === 'number' && !Number.isFinite(raw)) return zero;
    const rawStr = String(raw).trim();
    if (!rawStr) return zero;
    if (isCanonicalDecimal(rawStr)) {
        const formatted = normalizeDecimalForDisplay(rawStr, precision);
        if (!formatted || formatted === '0' || formatted === '-0') return zero;
        return showSymbol ? `${formatted} ${symbol}` : formatted;
    }
    if (!isBigIntLikeInteger(rawStr)) return zero;
    try {
        const formatted = normalizeDecimalForDisplay(
            bigintFormatUnits(BigInt(rawStr), decimals),
            precision
        );
        if (!formatted || formatted === '0' || formatted === '-0') return zero;
        return showSymbol ? `${formatted} ${symbol}` : formatted;
    } catch {
        return zero;
    }
}
