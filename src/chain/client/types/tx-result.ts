/**
 * The outcome of an extrinsic (shield, unshield, transfer…). `ok` is about the
 * DISPATCH, not the submission: a result can carry a real `txHash` and `blockHash` (the
 * extrinsic was included) while `ok` is false because the pallet rejected it, so a
 * caller that only checks for a thrown error treats a failed spend as a successful one.
 * `error` is the dispatch error, only when `ok` is false; `fee` the planck charged, as
 * decimal text, from the inclusion's `TransactionFeePaid` event, absent for an unsigned
 * extrinsic, which pays none.
 */
export type TxResult = {
    txHash: string;
    blockHash: string;
    blockNumber: number;
    ok: boolean;
    error?: string;
    fee?: string;
};
