const U32_MAX = 0xffff_ffff;

/** Throws, naming `field`, unless `value` is a uint32. */
export function assertU32(value: number, field: string): void {
    if (!Number.isInteger(value) || value < 0 || value > U32_MAX) {
        throw new Error(`${field}: expected a uint32, got ${value}`);
    }
}
