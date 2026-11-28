/**
 * Extensions the runtime may add that encode to nothing, neither in the extrinsic nor
 * in the signed payload, so the payload is the same with or without them.
 * `CheckValidatorCandidacy` arrives with runtime spec 21.
 */
export const ZERO_SIZED_EXTENSIONS = ['CheckValidatorCandidacy'];
