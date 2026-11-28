import { isHexOfLength } from '../../../../../../foundation';

/** A `[u8; 32]` / `Hash` argument: `0x`-prefixed, exactly 32 bytes of hex. */
export function assertHash(value: string, field: string): void {
    if (!isHexOfLength(value, 32)) {
        throw new Error(`${field}: expected a 0x-prefixed 32-byte hex string`);
    }
}
