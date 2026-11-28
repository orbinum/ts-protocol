/** Bytes read as a little-endian unsigned bigint. */
export function bytesToBigintLE(bytes: Uint8Array): bigint {
    let result = 0n;
    for (let i = bytes.length - 1; i >= 0; i--) {
        result = (result << 8n) | BigInt(bytes[i] ?? 0);
    }
    return result;
}
