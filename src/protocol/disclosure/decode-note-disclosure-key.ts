import { poseidon4 } from 'poseidon-lite/poseidon4';
import { base64UrlDecode } from '../../foundation/encoding';
import { DISCLOSURE_FORMAT } from './disclosure-format';
import type { DisclosurePayload } from './disclosure-payload';
import type { NoteDisclosure } from './note-disclosure';
import { outOfRangeField } from './out-of-range-field';
import { readHexField } from './read-hex-field';

const MAX_KEY_LENGTH = 1024;

/**
 * A disclosure key decoded and verified: every field in range and Poseidon4 of the
 * preimage equal to the commitment, so an edited key fails instead of decoding into
 * a lie. Null for any failure (oversized, malformed, another version, out of range,
 * wrong preimage): a caller showing it has one decision to make.
 */
export function decodeNoteDisclosureKey(key: string): NoteDisclosure | null {
    try {
        if (key.length > MAX_KEY_LENGTH) return null;
        if (!key.startsWith(DISCLOSURE_FORMAT.prefix)) return null;
        const payload = JSON.parse(
            base64UrlDecode(key.slice(DISCLOSURE_FORMAT.prefix.length))
        ) as DisclosurePayload;
        if (payload.v !== DISCLOSURE_FORMAT.version) return null;
        const commitment = readHexField(payload.c);
        const value = readHexField(payload.val);
        const assetId = readHexField(payload.aid);
        const ownerPk = readHexField(payload.opk);
        const blinding = readHexField(payload.bld);
        if (
            commitment === null ||
            value === null ||
            assetId === null ||
            ownerPk === null ||
            blinding === null
        ) {
            return null;
        }
        const disclosure: NoteDisclosure = { commitment, value, assetId, ownerPk, blinding };
        if (outOfRangeField(disclosure)) return null;
        return poseidon4([value, assetId, ownerPk, blinding]) === commitment ? disclosure : null;
    } catch {
        return null;
    }
}
