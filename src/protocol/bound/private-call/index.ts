/**
 * Private calls (`evm::private_call`, runtime spec 25): a bound spend that pays the
 * executor, a keyless address every private call shares, which makes each step's call
 * and hands back what it holds as one note.
 */
export { assertPrivateCallRequest, assertPrivateCallTerms } from './check';
export { privateCallCodec, privateCallFields, readPrivateCall } from './codec';
export { privateCallGasLimit, privateCallIntrinsicGas, privateCallMinFee } from './gas';
export {
    PRIVATE_CALL_EXECUTOR,
    PRIVATE_CALL_EXECUTOR_ACCOUNT_ID,
    PRIVATE_CALL_MAX_GAS,
    PRIVATE_CALL_MAX_INPUT,
    PRIVATE_CALL_MAX_STEPS,
} from './limits';
export type { PrivateCallRequest, PrivateCallStep, PrivateCallTerms } from './types';
