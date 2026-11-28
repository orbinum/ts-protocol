import { BN254_R } from '../../foundation/crypto';
import type { NoteDisclosureInput } from './note-disclosure-input';

const U128_MAX = (1n << 128n) - 1n;
const U32_MAX = 0xffff_ffffn;

/**
 * The first field outside its canonical range, or null: `value` a u128, `assetId` a
 * u32, the rest field elements. Poseidon reduces mod `r`, so without these bounds a
 * 1-planck note could "disclose" about 2^254 against the same commitment.
 */
export function outOfRangeField(note: NoteDisclosureInput): string | null {
    const inField = (n: bigint) => n >= 0n && n < BN254_R;
    if (note.value < 0n || note.value > U128_MAX) return 'value';
    if (note.assetId < 0n || note.assetId > U32_MAX) return 'assetId';
    if (!inField(note.ownerPk)) return 'ownerPk';
    if (!inField(note.blinding)) return 'blinding';
    if (!inField(note.commitment)) return 'commitment';
    return null;
}
