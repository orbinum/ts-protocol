import { assert32ByteRange } from './assert-32-byte-range';

/** A bigint as 32 little-endian bytes. Throws when it does not fit in 32 unsigned bytes. */
export function bigintTo32Le(n: bigint): Uint8Array {
    assert32ByteRange(n, 'bigintTo32Le');
    const buf = new Uint8Array(32);
    let v = n;
    for (let i = 0; i < 32; i++) {
        buf[i] = Number(v & 0xffn);
        v >>= 8n;
    }
    return buf;
}
