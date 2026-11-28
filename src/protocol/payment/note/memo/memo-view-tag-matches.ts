import { ENCRYPTED_MEMO_SIZE } from '../../../memo/layout';
import { memoViewTag } from './memo-view-tag';

/** Whether a memo's first nonce byte is the view tag of `sharedSecret`. */
export function memoViewTagMatches(memo: Uint8Array, sharedSecret: Uint8Array): boolean {
    return memo.length === ENCRYPTED_MEMO_SIZE && memo[0] === memoViewTag(sharedSecret);
}
