import { assert32ByteRange } from './assert-32-byte-range';

/**
 * A bigint as 32 little-endian numbers, the shape a polkadot-api extrinsic argument
 * takes. Throws when it does not fit in 32 unsigned bytes: this feeds commitments
 * straight into extrinsics, where a wrong value lands on chain.
 */
export function bigintTo32LeArr(n: bigint): number[] {
    assert32ByteRange(n, 'bigintTo32LeArr');
    const out: number[] = Array.from({ length: 32 }, () => 0);
    let v = n;
    for (let i = 0; i < 32; i++) {
        out[i] = Number(v & 0xffn);
        v >>= 8n;
    }
    return out;
}
