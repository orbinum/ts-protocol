/**
 * A received note ready to open: its 180-byte `memo`, 32-byte little-endian
 * `commitment`, the memo's ECDH `sharedSecret`, the recipient's `ownerPk` and its
 * `ownerPoint`, and, to prove a sender named by address, the recipient's
 * `viewingSecretKey` (without it, a note only an address claim explains is refused).
 */
export interface NoteToOpen {
    memo: Uint8Array;
    commitment: Uint8Array;
    sharedSecret: Uint8Array;
    ownerPk: bigint;
    ownerPoint: [bigint, bigint];
    viewingSecretKey?: Uint8Array;
}
