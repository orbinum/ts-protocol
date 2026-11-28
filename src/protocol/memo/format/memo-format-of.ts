import { ENCRYPTED_MEMO_SIZE, MEMO_FORMAT_OFFSET } from '../layout';
import type { MemoFormatByte } from './memo-format-byte';
import { MEMO_FORMAT_HANDSHAKE } from './memo-format-handshake';
import { MEMO_FORMAT_TAGGED } from './memo-format-tagged';

/**
 * A memo's format byte when the chain accepts it, as the pallet's
 * `EncryptedMemo::format` reads it; null for a legacy byte or anything that is not
 * a full 180-byte memo.
 */
export function memoFormatOf(memo: Uint8Array): MemoFormatByte | null {
    if (!(memo instanceof Uint8Array) || memo.length !== ENCRYPTED_MEMO_SIZE) return null;
    const format = memo[MEMO_FORMAT_OFFSET];
    return format === MEMO_FORMAT_TAGGED || format === MEMO_FORMAT_HANDSHAKE ? format : null;
}
