import { BABYJUB_SUBORDER } from '../field';
import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/**
 * `point` times a PUBLIC `scalar`, variable-time like the @zk-kit multiplication it
 * replaces: the scan's per-hint cost (about 1.5 ms with a full-width scalar on a
 * fresh point). A point off the curve throws, since arithmetic on it answers a point
 * of some other curve; a secret scalar goes through `secretMulPoint`.
 */
export function fastMulPoint(point: AffinePoint, scalar: bigint): AffinePoint {
    const p = BjjPoint.fromAffine({ x: point[0], y: point[1] });
    if (p.is0()) return [0n, 1n];
    p.assertValidity();
    const s = scalar % BABYJUB_SUBORDER;
    if (s === 0n) return [0n, 1n];
    const { x, y } = p.multiplyUnsafe(s).toAffine();
    return [x, y];
}
