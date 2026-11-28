import { bytesToBigintLE } from '../../../../../foundation/encoding';
import { isValidSenderPseudonym } from './is-valid-sender-pseudonym';
import { SENDER_PSEUDONYM_MAX } from './sender-pseudonym-max';
import { SOURCE_PK_LAYOUT } from './source-pk-layout';

/** The `sourcePk` naming the sender by `name`. Throws on an invalid pseudonym. */
export function encodeSenderPseudonym(name: string): bigint {
    if (!isValidSenderPseudonym(name)) {
        throw new Error(
            `encodeSenderPseudonym: a pseudonym is 1-${SENDER_PSEUDONYM_MAX} ASCII letters or digits`
        );
    }
    const bytes = new Uint8Array(32);
    for (let i = 0; i < name.length; i++) bytes[i] = name.charCodeAt(i);
    return (SOURCE_PK_LAYOUT.tagPseudonym << SOURCE_PK_LAYOUT.tagShift) | bytesToBigintLE(bytes);
}
