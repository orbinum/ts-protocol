/**
 * What a sender can still say about a note it sent, from public data alone: the
 * recipient output's `commitmentHex` (32-byte little-endian, `0x`), its `leafIndex`
 * when known, and its 180-byte `encryptedMemo` exactly as published.
 *
 * The memo travels verbatim, never opened (the sender holds no key for it), to be
 * forwarded inside a fresh payment slip; that is what re-issuing a slip after a lost
 * device means. The amount and recipient, sealed in the memo, are not recoverable
 * this way.
 */
export type NoteFacts = {
    commitmentHex: string;
    leafIndex?: number;
    encryptedMemo: string;
};
