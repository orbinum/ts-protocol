import { base64UrlEncode } from '../../foundation/encoding';
import { DISCLOSURE_FORMAT } from './disclosure-format';
import type { DisclosurePayload } from './disclosure-payload';
import type { NoteDisclosureInput } from './note-disclosure-input';
import { outOfRangeField } from './out-of-range-field';

/**
 * A note's preimage as a shareable `orbdisc:` key: value and asset, never the
 * spending key or the nullifier. Throws a `RangeError` on a field outside its range.
 */
export function createNoteDisclosureKey(note: NoteDisclosureInput): string {
    const field = outOfRangeField(note);
    if (field) throw new RangeError(`NoteDisclosure: ${field} out of range`);
    const hex = (n: bigint) => '0x' + n.toString(16);
    const payload: DisclosurePayload = {
        v: DISCLOSURE_FORMAT.version,
        c: hex(note.commitment),
        val: hex(note.value),
        aid: hex(note.assetId),
        opk: hex(note.ownerPk),
        bld: hex(note.blinding),
    };
    return DISCLOSURE_FORMAT.prefix + base64UrlEncode(JSON.stringify(payload));
}
