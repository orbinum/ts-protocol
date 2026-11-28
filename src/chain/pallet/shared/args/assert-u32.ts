const U32_MAX = 0xffff_ffff;

/** Throws, naming `where`, unless `value` is a u32. */
export function assertU32(value: number, where: string): void {
    if (!Number.isInteger(value) || value < 0 || value > U32_MAX) {
        throw new Error(`${where}: not a u32`);
    }
}
