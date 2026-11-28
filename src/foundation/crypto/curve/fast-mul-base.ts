import { BABYJUB_SUBORDER } from '../field/babyjub-suborder';
import type { AffinePoint } from './affine-point';
import { BjjPoint } from './bjj-point';

/** The generator times `scalar`, through noble's precomputed table (about 180 µs). */
export function fastMulBase(scalar: bigint): AffinePoint {
    const s = scalar % BABYJUB_SUBORDER;
    if (s === 0n) return [0n, 1n];
    const { x, y } = BjjPoint.BASE.multiply(s).toAffine();
    return [x, y];
}
