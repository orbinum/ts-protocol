/**
 * The `PrivateCall` pallet (`evm::private_call`, runtime spec 26): it has no calls of
 * its own (a private call is a `ShieldedPool.bound_spend`) and reports each call it runs.
 */
export type { PrivateCallOutcome } from './private-call-outcome';
export { privateCallOutcome } from './private-call-outcome-of';
