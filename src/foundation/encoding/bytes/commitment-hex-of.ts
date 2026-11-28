import { toHex } from '../hex';
import { bigintTo32Le } from './bigint-to-32-le';

/**
 * The hex a commitment is indexed by: its 32-byte little-endian form, the inverse of
 * `leHexToBigint`.
 *
 * Scan hints, vault records and a note's `commitmentHex` all use this spelling; a
 * big-endian one never matches, and a lookup then silently finds nothing.
 */
export function commitmentHexOf(commitment: bigint): string {
    return toHex(bigintTo32Le(commitment));
}
