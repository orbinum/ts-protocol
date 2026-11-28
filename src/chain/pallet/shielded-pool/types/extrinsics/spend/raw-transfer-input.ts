import type { Bytes32 } from '../bytes';

/** An input note a private transfer consumes, in SCALE wire form: its LE nullifier and commitment. */
export type RawTransferInput = {
    nullifier: Bytes32;
    commitment: Bytes32;
};
