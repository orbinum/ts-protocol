import { BABYJUB_SUBORDER } from '../field/babyjub-suborder';
import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/**
 * `point` times a PUBLIC `scalar`, variable-time like the @zk-kit multiplication it
 * replaces: the scan's per-hint cost (about 1.5 ms with a full-width scalar on a
 * fresh point). A secret scalar goes through `secretMulPoint`.
 */
export function fastMulPoint(point: AffinePoint, scalar: bigint): AffinePoint {
    const s = scalar % BABYJUB_SUBORDER;
    if (s === 0n) return [0n, 1n];
    const { x, y } = BjjPoint.fromAffine({ x: point[0], y: point[1] }).multiplyUnsafe(s).toAffine();
    return [x, y];
}
