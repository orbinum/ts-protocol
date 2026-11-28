import { BABYJUB_SUBORDER } from '../field/babyjub-suborder';
import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/**
 * `point` times a SECRET `scalar` (a viewing key, a fresh ephemeral), with no branch
 * or table access depending on the scalar's bits. A server opening slips multiplies
 * its key by points callers choose, and a scalar-dependent running time would let
 * them measure it. JS bigint arithmetic is not itself constant-time.
 */
export function secretMulPoint(point: AffinePoint, scalar: bigint): AffinePoint {
    const s = scalar % BABYJUB_SUBORDER;
    if (s === 0n) return [0n, 1n];
    const { x, y } = BjjPoint.fromAffine({ x: point[0], y: point[1] }).multiply(s).toAffine();
    return [x, y];
}
