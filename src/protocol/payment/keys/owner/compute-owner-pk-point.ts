import { mulPointEscalar } from '@zk-kit/baby-jubjub';
import { BABYJUB_SUBORDER, BN254_R } from '../../../../foundation/crypto';
import { modpow } from './modpow';
import { sqrtModR } from './sqrt-mod-r';

const BJJ_A = 168700n;
const BJJ_D = 168696n;

/**
 * The prime-subgroup BabyJubJub point with x coordinate `ax`, solving the curve for
 * y and keeping the root whose `[N]·P` is the identity; null when neither is.
 */
export function computeOwnerPkPoint(ax: bigint): [bigint, bigint] | null {
    const x2 = (ax * ax) % BN254_R;
    const num = (((1n - BJJ_A * x2) % BN254_R) + BN254_R) % BN254_R;
    const den = (((1n - BJJ_D * x2) % BN254_R) + BN254_R) % BN254_R;
    if (den === 0n) return null;
    const y = sqrtModR((num * modpow(den, BN254_R - 2n, BN254_R)) % BN254_R);
    if (y === null) return null;
    for (const candidate of [y, BN254_R - y]) {
        const point: [bigint, bigint] = [ax, candidate];
        const check = mulPointEscalar(point, BABYJUB_SUBORDER);
        if (check[0] === 0n && check[1] === 1n) return point;
    }
    return null;
}
