/**
 * Private calls (`evm::private_call`, runtime spec 26): a bound spend that pays a call
 * account, an EOA the wallet derives for the call, whose key signs it for that spend.
 * Each step's call is made from the account, then the ORB it holds comes back as one
 * note; anything else it is left holding stays with it, for the key's owner.
 */
export {
    callAccountAddress,
    PRIVATE_CALL_AUTH_VALIDATOR,
    privateCallAuthDigest,
    signPrivateCall,
} from './auth';
export {
    assertPrivateCallAuthorized,
    assertPrivateCallRequest,
    assertPrivateCallTerms,
} from './check';
export {
    privateCallCodec,
    privateCallFields,
    privateCallRequestCodec,
    privateCallRequestFields,
    readPrivateCall,
} from './codec';
export { privateCallGasLimit, privateCallIntrinsicGas, privateCallMinFee } from './gas';
export { PRIVATE_CALL_MAX_GAS, PRIVATE_CALL_MAX_INPUT, PRIVATE_CALL_MAX_STEPS } from './limits';
export type {
    PrivateCallAuthorized,
    PrivateCallRequest,
    PrivateCallStep,
    PrivateCallTerms,
} from './types';
