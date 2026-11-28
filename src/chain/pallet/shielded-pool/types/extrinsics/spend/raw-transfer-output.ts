import type { Bytes32 } from '../bytes';

/** An output note a private transfer creates, in SCALE wire form: its LE commitment and 180-byte memo. */
export type RawTransferOutput = {
    commitment: Bytes32;
    memo: number[];
};
