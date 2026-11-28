import { bytesToBigintLE } from '../../../../foundation/encoding';
import { encodePrivacyAddress, isOwnedBy } from '../../keys';
import { noteCommitment } from '../commitment';
import { memoViewTagMatches, openMemo } from '../memo';
import { decodeSenderClaim, senderAddressClaim } from '../sender';
import type { NoteToOpen } from './note-to-open';
import type { OpenedNote } from './opened-note';

/**
 * The note's amount and sender when it is the recipient's and consistent, else null:
 * the view tag must match and the memo open, the note must be the recipient's
 * (directly or by stealth), and the commitment must recompute from what the memo
 * says. An address claim that did not shape the commitment is reported anonymous; one
 * that did is proven with the recipient's viewing key.
 */
export function openNote(note: NoteToOpen): OpenedNote | null {
    const { memo, commitment, sharedSecret } = note;
    if (!memoViewTagMatches(memo, sharedSecret)) return null;
    const plaintext = openMemo(memo, commitment, sharedSecret);
    if (!plaintext) return null;
    if (!isOwnedBy(plaintext.ownerPk, note.ownerPk, note.ownerPoint, sharedSecret)) return null;
    const onChain = bytesToBigintLE(commitment);
    const { value, assetId, ownerPk } = plaintext;
    if (noteCommitment(value, assetId, ownerPk, plaintext.blinding) === onChain) {
        const claim = decodeSenderClaim(plaintext.sourcePk);
        return {
            value,
            assetId,
            sender: claim.kind === 'pseudonym' ? claim : { kind: 'anonymous' },
        };
    }
    if (!note.viewingSecretKey) return null;
    const claim = senderAddressClaim(plaintext, sharedSecret, note.viewingSecretKey);
    if (!claim || noteCommitment(value, assetId, ownerPk, claim.blinding) !== onChain) return null;
    return {
        value,
        assetId,
        sender: {
            kind: 'address',
            address: encodePrivacyAddress(claim.ownerPk, claim.viewingPublicKey),
        },
    };
}
