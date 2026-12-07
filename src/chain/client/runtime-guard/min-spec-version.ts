/**
 * Oldest runtime this SDK reads and encodes for: private calls from call accounts
 * (`BoundAction::PrivateCall` at index 2, signed by the account), private staking
 * priced on rewards not compounded yet, the nominator unbonding the runtime works out
 * (`EraPruning.FastUnbond`), bound spends and their signed texts.
 */
export const MIN_SPEC_VERSION = 26;
