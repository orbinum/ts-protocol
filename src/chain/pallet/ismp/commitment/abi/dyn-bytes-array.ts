import { concatBytes } from '@noble/hashes/utils.js';
import { abiWord } from './abi-word';
import { dynBytes } from './dyn-bytes';

/** ABI `bytes[]`: a count word, one offset per element, then each element's `bytes`. */
export function dynBytesArray(items: string[]): Uint8Array {
    const encoded = items.map(dynBytes);
    let offset = items.length * 32;
    const heads = encoded.map((e) => {
        const head = abiWord(offset);
        offset += e.length;
        return head;
    });
    return concatBytes(abiWord(items.length), ...heads, ...encoded);
}
