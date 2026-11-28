/** Whether `value` is a plain decimal with a fraction point: no grouping, exponent or `+`. */
export function isCanonicalDecimal(value: string): boolean {
    return /^-?(?:\d+\.\d*|\d*\.\d+)$/.test(value);
}
