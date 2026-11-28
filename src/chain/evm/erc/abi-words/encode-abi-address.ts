/** An address argument as one 32-byte ABI word (64 hex, no `0x`). */
export function encodeAbiAddress(address: string): string {
    return address.toLowerCase().replace(/^0x/, '').padStart(64, '0');
}
