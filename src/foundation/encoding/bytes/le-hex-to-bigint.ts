import { fromHex } from '../hex';
import { bytesToBigintLE } from './bytes-to-bigint-le';

/**
 * Little-endian hex of exactly 32 bytes, with or without `0x`, as a bigint: the
 * inverse of `commitmentHexOf`. Any other length throws, since a short or long value
 * read as a field element would name a different root or commitment.
 */
export function leHexToBigint(hex: string): bigint {
    const bytes = fromHex(hex);
    if (bytes.length !== 32) throw new Error(`Expected 32 bytes of hex, got ${bytes.length}`);
    return bytesToBigintLE(bytes);
}
