/**
 * A payment proof's fields, `0x` hex: the note's 32-byte little-endian `commitmentHex`,
 * its 180-byte `encryptedMemo`, and the 32-byte `ephemeralSecretKey` it was sealed with.
 */
export interface PaymentProof {
    commitmentHex: string;
    encryptedMemo: string;
    ephemeralSecretKey: string;
}
