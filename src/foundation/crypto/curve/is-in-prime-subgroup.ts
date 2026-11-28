import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/**
 * Whether an on-curve point lies in the prime-order subgroup. Multiplies by the
 * order itself, which `fastMulPoint` cannot: it reduces the scalar first and would
 * always answer the identity.
 */
export function isInPrimeSubgroup(point: AffinePoint): boolean {
    return BjjPoint.fromAffine({ x: point[0], y: point[1] }).isTorsionFree();
}
