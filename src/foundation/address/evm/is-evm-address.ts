/** Whether `addr` is a `0x`-prefixed 20-byte EVM address. */
export function isEvmAddress(addr: string): boolean {
    return /^0x[0-9a-fA-F]{40}$/.test(addr);
}
