import { Bytes, Struct, Variant, u128, u32 } from '@polkadot-api/substrate-bindings';

const key32 = Bytes(32);

/** The SCALE codec of the runtime's `staking::private::Action`. */
export const privateStakingCodec = Variant({
    Enter: Struct({ pool_id: u32, owner_pk: key32, blinding: key32, min_shares: u128 }),
    Exit: Struct({ pool_id: u32, owner_pk: key32, blinding: key32, min_value: u128 }),
});
