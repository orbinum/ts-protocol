/** A nullifier's status as the node sends it. */
export type RawRpcV2NullifierStatus = {
    nullifier: string;
    is_spent: boolean;
};
