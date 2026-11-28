/** An amount from a decoded field (a bigint, a safe integer or decimal text); null otherwise. */
export function readAmount(v: unknown): bigint | null {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number' && Number.isSafeInteger(v)) return BigInt(v);
    return typeof v === 'string' && /^\d+$/.test(v) ? BigInt(v) : null;
}
