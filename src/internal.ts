/**
 * `@orbinum/protocol/internal`: primitives `@orbinum/wallet-sdk` builds custody on.
 *
 * Not part of the public API: no compatibility promise across minor versions. A host
 * talking to Orbinum never needs these.
 */
export { fastMulBase, fastMulPoint, secretMulPoint } from './foundation/crypto/curve';
export { bytesToBjjScalar } from './protocol/memo/scalar';
