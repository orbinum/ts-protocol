/**
 * Pool-admission rejection codes, as `pallet_shielded_pool::validate_unsigned::codes`
 * defines them. `InvalidAction` (14): a bound spend's action refused by the pallet that
 * runs it (pool closed, a minimum, a full queue).
 */
export const POOL_REJECTIONS = {
    1: 'UnknownRoot',
    2: 'AllInputsDummy',
    3: 'InsufficientPoolBalance',
    4: 'AmountOverflow',
    10: 'UnsupportedCircuitVersion',
    11: 'InvalidMemo',
    12: 'InvalidProof',
    13: 'InvalidSpend',
    14: 'InvalidAction',
} as const;
