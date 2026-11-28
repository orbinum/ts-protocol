import { BN254_R } from '../../../../foundation/crypto';
import { modpow } from './modpow';

/** A square root of `y2` mod BN254 `r` by Tonelli-Shanks, or null for a non-residue. */
export function sqrtModR(y2: bigint): bigint | null {
    if (y2 === 0n) return 0n;
    if (modpow(y2, (BN254_R - 1n) / 2n, BN254_R) !== 1n) return null;
    let s = 0n;
    let q = BN254_R - 1n;
    while ((q & 1n) === 0n) {
        q >>= 1n;
        s++;
    }
    if (s === 1n) return modpow(y2, (BN254_R + 1n) / 4n, BN254_R);
    let z = 2n;
    while (modpow(z, (BN254_R - 1n) / 2n, BN254_R) === 1n) z++;
    let m = s;
    let c = modpow(z, q, BN254_R);
    let t = modpow(y2, q, BN254_R);
    let r = modpow(y2, (q + 1n) / 2n, BN254_R);
    for (;;) {
        if (t === 1n) return r;
        let i = 1n;
        let tmp = (t * t) % BN254_R;
        while (tmp !== 1n) {
            tmp = (tmp * tmp) % BN254_R;
            i++;
        }
        const b = modpow(c, 1n << (m - i - 1n), BN254_R);
        m = i;
        c = (b * b) % BN254_R;
        t = (t * c) % BN254_R;
        r = (r * b) % BN254_R;
    }
}
