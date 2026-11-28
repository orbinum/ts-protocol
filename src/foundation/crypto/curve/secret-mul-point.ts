import { BABYJUB_SUBORDER } from '../field';
import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/**
 * `point` times a SECRET `scalar` (a viewing key, a fresh ephemeral), with no branch
 * or table access depending on the scalar's bits. A server opening slips multiplies
 * its key by points callers choose, and a scalar-dependent running time would let
 * them measure it. JS bigint arithmetic is not itself constant-time. The point must be
 * on the curve and in the prime-order subgroup, or this throws: a small- or
 * mixed-order point would leak the scalar modulo the cofactor to whoever chose it,
 * whatever check the caller forgot.
 */
export function secretMulPoint(point: AffinePoint, scalar: bigint): AffinePoint {
    const p = BjjPoint.fromAffine({ x: point[0], y: point[1] });
    p.assertValidity();
    if (p.is0() || !p.isTorsionFree())
        throw new Error('secretMulPoint: point outside the prime subgroup');
    const s = scalar % BABYJUB_SUBORDER;
    if (s === 0n) return [0n, 1n];
    const { x, y } = p.multiply(s).toAffine();
    return [x, y];
}
