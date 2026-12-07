import { Bytes, Struct } from '@polkadot-api/substrate-bindings';
import { privateCallRequestCodec } from './private-call-request-codec';

/** The SCALE codec of the runtime's `evm::private_call::Authorized`, what `BoundAction::PrivateCall` holds. */
export const privateCallCodec = Struct({
    request: privateCallRequestCodec,
    signature: Bytes(65),
});
