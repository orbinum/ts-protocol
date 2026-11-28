/** An ABI word: 32 bytes, big-endian, left-padded. */
export function abiWord(value: bigint | number): Uint8Array {
    const out = new Uint8Array(32);
    let n = BigInt(value);
    for (let i = 31; i >= 0 && n > 0n; i--) {
        out[i] = Number(n & 0xffn);
        n >>= 8n;
    }
    return out;
}
