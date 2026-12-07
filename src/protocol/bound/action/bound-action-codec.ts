import { Variant } from '@polkadot-api/substrate-bindings';
import { privateCallCodec } from '../private-call';
import { privateStakingCodec } from '../private-staking';

/**
 * The SCALE codec of the runtime's `BoundAction`. Index 1, the shared-executor call of
 * spec 25, is retired: an old encoding fails to decode instead of meaning something else.
 */
export const boundActionCodec = Variant(
    {
        PrivateStaking: privateStakingCodec,
        PrivateCall: privateCallCodec,
    },
    [0, 2]
);
