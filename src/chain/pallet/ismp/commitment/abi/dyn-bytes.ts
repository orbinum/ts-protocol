import { concatBytes } from '@noble/hashes/utils.js';
import { abiWord } from './abi-word';

const toBytes = (input: string): Uint8Array => {
    if (/^0x([0-9a-fA-F]{2})*$/.test(input)) {
        const body = input.slice(2);
        const out = new Uint8Array(body.length / 2);
        for (let i = 0; i < out.length; i++)
            out[i] = Number.parseInt(body.slice(i * 2, i * 2 + 2), 16);
        return out;
    }
    return new TextEncoder().encode(input);
};

/**
 * ABI `bytes` of `input`: a length word, then the payload right-padded to a 32-byte
 * multiple. `0x` hex is taken as bytes, anything else as UTF-8 text, which is what a
 * state machine id is.
 */
export function dynBytes(input: string): Uint8Array {
    const raw = toBytes(input);
    const padded = new Uint8Array(Math.ceil(raw.length / 32) * 32);
    padded.set(raw);
    return concatBytes(abiWord(raw.length), padded);
}
