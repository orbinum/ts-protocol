import { toHex } from '../../../../foundation';
import type { AbiParam } from './abi-param';
import { encode } from './encode';

/** An ABI-encoded call as `0x` hex. */
export function encodeHex(selector: Uint8Array, ...params: AbiParam[]): string {
    return toHex(encode(selector, ...params));
}
