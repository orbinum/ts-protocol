import { Variant } from '@polkadot-api/substrate-bindings';
import { privateCallCodec } from '../private-call';
import { privateStakingCodec } from '../private-staking';

/** The SCALE codec of the runtime's `BoundAction`. */
export const boundActionCodec = Variant({
    PrivateStaking: privateStakingCodec,
    PrivateCall: privateCallCodec,
});
