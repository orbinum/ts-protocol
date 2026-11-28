import { MEMO_FORMAT_TAGGED } from '../format';
import { ENCRYPTED_MEMO_SIZE, MEMO_FORMAT_OFFSET } from '../layout';

/**
 * A 180-byte memo carrying nothing: zeros but the TAGGED format byte, so the chain
 * accepts it and scanners skip it.
 */
export function dummyMemo(): Uint8Array {
    const memo = new Uint8Array(ENCRYPTED_MEMO_SIZE);
    memo[MEMO_FORMAT_OFFSET] = MEMO_FORMAT_TAGGED;
    return memo;
}
