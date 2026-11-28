import { BABYJUB_SUBORDER } from '../../../foundation/crypto';

/**
 * 32 bytes as a usable BabyJubJub scalar (big-endian, mod the subgroup order, never
 * zero). The length is checked: the reduction turns any input into a scalar, so a
 * truncated or zeroed buffer would otherwise give one another wallet could reach.
 */
export function bytesToBjjScalar(bytes: Uint8Array): bigint {
    if (bytes.length !== 32) {
        throw new Error(`bytesToBjjScalar: expected 32 bytes, got ${bytes.length}`);
    }
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return BigInt('0x' + hex) % BABYJUB_SUBORDER || 1n;
}
