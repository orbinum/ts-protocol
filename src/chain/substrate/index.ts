/**
 * The Substrate side of the chain: the PAPI-backed client, blocks and events decoded
 * under their own runtime, metadata caching, browser wallet extensions, signers, and
 * the SCALE primitives a consumer decoding storage or building a call needs (pinned
 * here so they cannot drift from the polkadot-api version this SDK compiles against).
 * `SubstrateSigner` is polkadot-api 3's `TxCreator`, which creates the transaction and
 * owns the key while doing so; `getSubstrateSigner` builds one from a raw keypair
 * (servers, tests, any host with no extension). Browser wallet extensions are
 * `@orbinum/protocol/browser`.
 */
export {
    AccountId,
    Blake2256,
    Keccak256,
    Storage,
    u128,
    u64,
} from '@polkadot-api/substrate-bindings';
export { base58 } from '@scure/base';
export { getSs58AddressInfo } from 'polkadot-api';
export { getTxCreator as getSubstrateSigner } from 'polkadot-api/tx-creator';
export type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
export { auraSlot, authorFromSlot, timestampFromExtrinsics } from './blocks';
export { SubstrateClient } from './client';
export type { SubstrateConnectOptions } from './client';
export type { DynamicBuilder, ExtrinsicDecoder } from './decoders';
export * from './ed25519Text/index';
export * from './extrinsic/index';
export { guardedMetadataCache } from './metadata-cache';
export type { MetadataCache } from './metadata-cache';
export type {
    BlockInfo,
    ChainInfo,
    EventData,
    EventPhase,
    EventRecord,
    RawBlock,
    RawBlockHeader,
    SystemHealth,
} from './types';
