import { BN254_R, bytesToBigintLE } from '../../../../../../foundation';

/** 32 little-endian bytes of a non-zero element of the BN254 scalar field. */
export function assertFieldKey(bytes: Uint8Array, field: string): void {
    if (!(bytes instanceof Uint8Array) || bytes.length !== 32) {
        throw new Error(`${field}: expected 32 bytes`);
    }
    const n = bytesToBigintLE(bytes);
    if (n === 0n || n >= BN254_R) throw new Error(`${field}: not a non-zero field element`);
}
