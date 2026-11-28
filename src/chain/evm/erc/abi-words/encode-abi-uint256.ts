/** A uint256 argument as one 32-byte ABI word (64 hex, no `0x`). */
export function encodeAbiUint256(value: bigint): string {
    return value.toString(16).padStart(64, '0');
}
