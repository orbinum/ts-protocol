/** One created note: its `0x` commitment and its 180-byte memo, required (a note without a valid memo is irrecoverable). */
export type PrivateTransferOutput = {
    commitment: string;
    encryptedMemo: Uint8Array;
};
