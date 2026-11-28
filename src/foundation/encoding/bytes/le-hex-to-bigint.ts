import { fromHex } from '../hex';
import { bytesToBigintLE } from './bytes-to-bigint-le';

/** Little-endian hex, with or without `0x`, as a bigint: the inverse of `commitmentHexOf`. */
export function leHexToBigint(hex: string): bigint {
    return bytesToBigintLE(fromHex(hex));
}
