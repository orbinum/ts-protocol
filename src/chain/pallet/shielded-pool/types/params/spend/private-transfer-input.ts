/**
 * One spent note, by nullifier only (`0x` hex). Its commitment never leaves the wallet:
 * the proof hides which leaf it is, and the call has no field for it.
 */
export type PrivateTransferInput = {
    nullifier: string;
};
