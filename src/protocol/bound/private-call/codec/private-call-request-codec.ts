import { Bytes, Struct, Vector, u128, u32, u64 } from '@polkadot-api/substrate-bindings';

const key32 = Bytes(32);

/** The SCALE codec of the runtime's `evm::private_call::Request`. */
export const privateCallRequestCodec = Struct({
    account: Bytes(20),
    deadline: u32,
    gas_limit: u64,
    steps: Vector(Struct({ target: Bytes(20), input: Bytes(), value: u128 })),
    min_return: u128,
    owner_pk: key32,
    blinding: key32,
});
