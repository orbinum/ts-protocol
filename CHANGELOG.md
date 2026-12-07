# Changelog

All notable changes to `@orbinum/protocol` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.24.1] - 2026-12-07

### Fixed

- `EVENT_FIELDS` lists every spec 26 event: `EVM.ContractCreated { address, creator }`, which
  the runtime emits for every deployment that stays (nested `CREATE`/`CREATE2` and private
  call steps included), and `PrivateCall.RetiredRecovered { gas_used }`, the root-only
  recovery of what spec-25 calls left with the retired executor. 0.24.0 was read from a
  spec 26 build without them.

## [0.24.0] - 2026-12-04

For runtime spec 26 (transaction version 9). A private call no longer runs from one
executor every call shares: it runs from a call account, an EOA the wallet derives for
it, whose key signs the call for one spend.

### Security

- **A private call's steps run from the caller's own account.** Under spec 25 every
  call ran from `H160("orbinum/private-call")`, so anyone with a note could act as that
  address: use a role, allowance or position a contract granted it, or take what an
  earlier call left with it. Each call now names its `account` and carries the
  account's secp256k1 signature over `privateCallAuthDigest`, which binds the chain
  (genesis hash), the spend (its nullifier) and every field of the request. The runtime
  refuses a call whose signature does not recover `account`, before verifying the proof.

### Added

- `PrivateCallAuthorized { request, signature }`: what `BoundAction::PrivateCall` holds
  now. `signature` is `r ‖ s ‖ v`, 65 bytes, low `s` and `v` the raw recovery id.
- `privateCallAuthDigest(genesisHash, nullifier, request)`:
  `keccak256(0x19 ‖ 0x00 ‖ PRIVATE_CALL_AUTH_VALIDATOR ‖ genesis_hash ‖ nullifier ‖
  blake2_256(SCALE(request)))`, an EIP-191 version-0 message, matching the runtime's
  vector (`the_signed_digest_is_what_clients_sign`).
- `signPrivateCall(secretKey, genesisHash, nullifier, request)`: the request signed by
  its account's key (RFC 6979, so deterministic), as `PrivateCallAuthorized`; throws
  when the key is not `request.account`'s.
- `callAccountAddress(secretKey)`: the EVM address of a call account's key.
- `PRIVATE_CALL_AUTH_VALIDATOR`: the 20-byte tag `orbinum/private-call` the digest names.
- `assertPrivateCallAuthorized(call, where, amount?)`: `assertPrivateCallRequest` and a
  65-byte signature; `assertBoundAction` runs it for a private call.
- `privateCallRequestCodec` and `privateCallRequestFields`: the request alone, as the
  digest hashes it.
- `PrivateCallOutcome.account`: the call account `PrivateCall.Executed` names.
- `orbinum_privateCall`: an optional `account` param reuses a call account of the
  wallet's, with a `minReturn` of at least 1 (such a call must mint, or the wallet cannot
  recover its output key), and the receipt names the `account` the steps ran from.

### Changed

- **`MIN_SPEC_VERSION` is 26**: a private call this SDK signs is one only spec 26
  decodes, and `OrbinumClient.connect` refuses older runtimes.
- `BoundAction`'s `PrivateCall` is variant 2 and holds a `PrivateCallAuthorized`.
  Variant 1 is retired: an old encoding fails to decode instead of meaning something
  else.
- `PrivateCallRequest` gains `account` (`0x`, 20 bytes), its first field on the wire;
  `assertPrivateCallRequest` checks it.
- `simulatePrivateCall(evm, account, steps, amount)` and
  `estimatePrivateCallGas(evm, account, steps, amount)` call from the call account,
  holding its balance at the latest block and `amount` on top, as the spend leaves it.
- `EVENT_FIELDS` read from spec 26: `PrivateCall.Executed` starts with `account`.
- **`privateCallOutcome(events, account, extrinsic?)` takes the call account** and reads
  only its `PrivateCall.Executed`: a block may run other private calls, and the first one
  among its events need not be the caller's. A reused account may run twice in one
  block: `extrinsic`, the call's index in its block, keeps only that extrinsic's events.
- `PRIVATE_CALL_MAX_GAS` is 16 777 216, an Ethereum transaction's most gas (EIP-7825):
  spec 26 caps a call there, below a quarter of a block's.
- The `ed25519_text_vectors.json` fixture follows the runtime's spec 26 and
  transaction version 9.

### Removed

- `PRIVATE_CALL_EXECUTOR` and `PRIVATE_CALL_EXECUTOR_ACCOUNT_ID`: there is no shared
  executor. A call's recipient is its account's id, `evmToMappedAccountHex(account)`.

## [0.23.0] - 2026-11-30

### Added

- `evmOverWs` in `OrbinumClientConfig` and `ClientProviderConfig`: single EVM calls go
  over the Substrate WebSocket, which serves `eth_*` too, so each costs no HTTP request
  and reads the same node as the Substrate side. Batches stay on `evmRpc`: one request
  for all of them there, where a socket would count each call against its rate limit.
- `EvmClient` takes an optional third argument, `send` (type `EvmSend`), carrying its
  single calls instead of HTTP.

## [0.22.0] - 2026-11-28

### Security

- **The sender a proof or slip names is now bound to the chain.** The memo's sender
  field is not part of the note commitment, so anyone holding a proof (or the
  recipient's viewing key) could re-encrypt the memo under another sender name and
  `checkPaymentProof` would still accept it. `verifyPaymentProof` and `verifyPayment`
  now compare the memo they carry with `ShieldedPool.CommitmentMemos`, which the
  runtime writes once, as the spender's proof bound it (`memo_hash`). A rewritten
  proof is `invalid-proof`; a rewritten slip is `not-accepted`. `checkPaymentProof`
  (offline) documents that its `sender` is unverified.
- Node answers are checked before they are believed:
  - Merkle proofs need a valid leaf index, the leaf's tree id, depth 20, canonical
    32-byte siblings and root.
  - `getMerkleProofByCommitment` verifies that the path takes the commitment to the
    root.
  - `getMerkleProof` checks that the answer is for the index asked.
  - Nullifier status needs a boolean `is_spent` and the echoed nullifier.
  - `sendRawTransaction` checks the returned hash against `keccak256(raw)`.
  - `waitForReceipt` accepts only `status: 0x1` for the same `transactionHash`.
  - A JSON-RPC batch that answers an id twice is refused.
- Stricter dapp-facing guards in `@orbinum/protocol/provider`:
  - `eth_sendTransaction` accepts only the fields of `EthTransactionRequest`, plus
    `type` `0x0`/`0x2`.
  - Quantities must be canonical (`0x0`, no leading zeros).
  - `personal_sign` is limited to 16 KiB once decoded.
  - Typed data sent as an object is serialised, measured and re-read, so getters,
    cycles and oversized objects are refused.
  - A sparse private-call `steps` array is refused.
  - EIP-6963 keeps the first announcement per uuid, as a frozen copy. When several
    announcements claim Orbinum's `rdns`, only the one that is
    `window.orbinum.ethereum` is used.
  - Discovery and `providerRpcErrorOf` survive throwing getters.
  - `waitForOrbinumProvider` keeps waiting after an initialized event with no
    provider behind it.
- EIP-712 hashing refuses members that the types do not declare, in the message or
  the domain, and integer strings longer than 256 bits.
- EIP-1559 fields are bounded:
  - chain id positive and 64-bit;
  - nonce and gas 64-bit;
  - fees and value 256-bit.
- `secretMulPoint` refuses a point off the curve, the identity, or a point outside the
  prime subgroup. `fastMulPoint` refuses a point off the curve.
- `verifyPath` refuses a leaf, sibling or root outside `[0, r)`.
- `decodeBoundAction` reads pool ids and deadlines only from integers or decimal text.
  It no longer coerces values with `Number`, so `''`, `true` and `'0x3'` are refused.
  Amounts are capped at 39 digits.
- `isOrWrapsUnsignedOnlyCall` refuses a call nested deeper than it inspects.
- Shielded-pool leaf indices are read from text only as decimal digits.
- Optional `expectedGenesis` for `getEd25519TextSigner` and `getEcdsaTextSigner`. A
  transaction a node built for another chain is refused before signing.
- Connection errors name only the node's scheme and host (`urlOrigin`), never a path,
  query or credentials.

### Changed

- **`verifyPayment` answers one `not-accepted`** for every refusal of the slip itself:
  not sealed to this key, not this owner's note, another asset or amount, or a memo
  other than the chain's. It replaces `not-for-you`, `wrong-asset` and
  `wrong-amount`, so a probing sender learns nothing.
- **`NoteTreeLookup` requires `getCommitmentMemo(commitmentHex, finality)`**.
  `client.privacy` provides it through the new `PrivacyModule.getCommitmentMemo` and
  `getCommitmentMemo`.
- `orbinum-verify.wasm` also returns `memoStorageKey` and `memoStorageValue`. The
  host reads the key at the finalized head and requires an exact match.
- `isEvmAddress` validates the EIP-55 checksum of a mixed-case address
  (`hasValidEvmChecksum`).
- `isSubstrateAddress` and `substrateSs58ToAccountIdHex` take an optional
  `ss58Prefix` and refuse addresses of other networks when it is given.
- `hexToNumber` requires the `0x` prefix.
- `leHexToBigint` requires exactly 32 bytes.
- `fromBase64` and `base64UrlDecode` accept only canonical encodings. The WASI
  `atob` polyfill treats `=` as padding only when the length is a multiple of four,
  as WHATWG does.
- `isHexOfLength` matches nothing for a non-integer length.
- `parseAmount` refuses input longer than 100 characters, `decimals` outside 0–38,
  and amounts above u128. Its validating regex runs in linear time.
- `formatIntegerGrouped` groups by slicing, in linear time.
- `formatAmountPlain` keeps the sign of a negative amount.
- `@orbinum/protocol/internal` exports only what `@orbinum/wallet-sdk` uses:
  `fastMulBase`, `fastMulPoint`, `secretMulPoint` and `bytesToBjjScalar`.
  `isInPrimeSubgroup` and `MemoFormat` are no longer exported there; both stay inside
  the package (the viewing-key checks and the call builders use them).

### Added

- `COMMITMENT_MEMOS_PREFIX`, `commitmentMemoKey`, `encodeCommitmentMemo`,
  `decodeCommitmentMemo`, `getCommitmentMemo`, `hasValidEvmChecksum` and `urlOrigin`.
- Dev dependency `@vitest/coverage-v8`, for coverage reports.

## [0.21.0] - 2026-11-28

### Added

- **`@orbinum/protocol/provider`**, a new entry for connecting a dapp to Orbinum
  Wallet. It loads no peer at runtime.
  - `window.orbinum`: `OrbinumProvider` and its typed `request`
    (`OrbinumRequest<M>`), `OrbinumMethods`, `ORBINUM_METHODS`, `isOrbinumMethod`
    and `OrbinumEventMap`. The methods are `orbinum_requestAccounts`,
    `orbinum_accounts`, `orbinum_chain`, `orbinum_permissions`,
    `orbinum_requestPermissions`, `orbinum_transfer`, `orbinum_privateTransfer`,
    `orbinum_privateCall` and `orbinum_signMessage`. Their params and results:
    `OrbinumAccount`, `OrbinumChainInfo`, `OrbinumPermissions`,
    `OrbinumTransferParams`/`Receipt`, `OrbinumPrivateTransferParams`/`Receipt`,
    `OrbinumPrivateCallParams`/`Step`/`Receipt`, `OrbinumSignMessageParams` and
    `OrbinumSignature` (its `scheme`, `eip191` or `sr25519`, is the signing account's key's).
    Amounts are planck as decimal strings (`PlanckString`).
  - EIP-1193: `Eip1193Provider`, `RequestArguments`, `Eip1193EventMap`,
    `EthTransactionRequest`, and the methods the wallet answers
    (`ORBINUM_EIP1193_METHODS`, `isOrbinumEip1193Method`, `isEip1193ReadMethod`).
  - EIP-6963: `Eip6963ProviderInfo`, `Eip6963ProviderDetail`,
    `requestEip6963Providers({ timeoutMs })`, `announceEip6963Provider(detail)`,
    `isEip6963ProviderDetail` and `ORBINUM_WALLET_RDNS` (`network.orbinum.wallet`).
  - Discovery: `getOrbinumProvider()`, `waitForOrbinumProvider({ timeoutMs })`,
    `getOrbinumEip1193Provider({ timeoutMs })` and `ORBINUM_INITIALIZED_EVENT`. They
    answer null off-page; they never throw.
  - Errors: `PROVIDER_ERROR_CODES` (4001, 4100, 4200, 4900, 4901, 4902, -32602,
    -32603), `ProviderRpcError` (with `toShape()`) and `providerRpcErrorOf(error)`,
    which reads the class or the plain `{ code, message }` that crossed the page.
  - Guards, one per method. They check shape and size, never meaning:
    `isOrbinumTransferParams`, `isOrbinumPrivateTransferParams`,
    `isOrbinumPrivateCallParams` (within `PRIVATE_CALL_MAX_*`),
    `isOrbinumSignMessageParams`, `isOrbinumRequestPermissionsParams`,
    `isEthSendTransactionParams`, `isPersonalSignParams`, `isSignTypedDataV4Params`
    and `isSwitchChainParams`. Their building blocks (`isPlanckString`,
    `isHexData`, `isHexQuantity`, `isEvmAddressShape`, `isSs58Shape`,
    `isPrivacyAddressShape`) and their bounds are exported too.
  - Private connections: `orbinum_requestPrivateConnection` connects an origin
    without sharing any account, `orbinum_privacyAddress` gives the `orbpriv3:`
    address once the origin holds the `privacy` permission, and
    `OrbinumConnection` (`none`, `private`, `public`) says how an origin is
    connected.
  - The page, reached without `lib.dom`: `getPageWindow()`, `createPageEvent()`,
    `PageWindow`, `PageEvent` and `PageEventListener`.
- **EVM signing without a key** (root entry), for a wallet's EVM account:
  - `eip1559SigningHash(tx)` and `serializeSignedEip1559(tx, { r, s, yParity })`
    for type-2 transactions, with `Eip1559Transaction`, `rlpEncode` and
    `quantityBytes`. The result is what `EvmClient.sendRawTransaction` takes.
    Checked against the dev chain.
  - `personalMessageHash(message)` (EIP-191) and `typedDataHash(typedData)`
    (EIP-712 v4), with `encodeTypedDataType`, `typedDataTypeHash` and
    `typedDataStructHash`. Checked against the EIP's `Mail` example.
- **Functions behind the pallet clients** (root entry), callable with any client:
  `getAccountBalance` and `transferKeepAlive` (balances); `getAllCircuitVersions`,
  `getCircuitVersionInfo`, `verificationStats`, `allVerificationStats` and
  `proofSystem` (zk-verifier). The modules (`BalancesModule`,
  `ZkVerifierModule`) are now thin facades over them.
- `privatePartOf(quote, shares, total)`: what `shares` are worth of `total` at the
  pool's offset price, as `privateShareValue` and the exit rules compute it.
- `assertSupportedRuntime(substrate)`, the check `OrbinumClient.connect` runs
  against `MIN_SPEC_VERSION`.
- `SERVER_BUSY_TEXT`, beside `isServerBusyError` and `SERVER_BUSY_CODE`.
- Types: `RpcRequester` (anything with `request(method, params)`, which
  `SubstrateClient` and `EvmClient` are), `SubstrateConnectOptions` (the options
  of `SubstrateClient.connect`) and `FieldGet` (the field reader of
  `mapExtrinsicArgs` and `mapZkEventData`).

### Changed

- **The source is reorganised: one responsibility per file.** Every module is a
  kebab-case file exporting one thing, folders hold at most eight entries and
  every barrel is enumerated. Classes that did several jobs (the pallet modules,
  `PrivacyModule`, `ChainModule`, `EvmClient`, `EvmExplorer`, `SubstrateClient`,
  the precompile bindings) are thin facades over functions, one per file. No
  name was removed from any entry (`.`, `/browser`, `/internal`, `/provider`):
  code importing from the package's entries keeps working. Imports that reached
  into `src/` or `dist/` paths do not: the files moved (for example
  `chain/substrate/ed25519Text` is now `chain/substrate/text-signature`, and the
  staking pallets live under `chain/pallet/staking/{direct,pools,private}`). The
  WASI verifier's source (`wasm/`) follows the same layout.
- The `privacy_*` and `chain_*` endpoints, the zk-verifier reads and the other
  node reads take any `RpcRequester`, not only a `SubstrateClient`.
- `EvmExplorer.getTokenInfo` decodes a token's ABI answers with the same
  decoders as the `erc` helpers: a malformed `decimals` answer reads as `0`
  instead of failing the whole call.
- Concatenating bytes uses `@noble/hashes`' `concatBytes` everywhere, replacing
  three private copies.

### Fixed

- The layering test now reads Windows paths. It split them on `/` only, so on
  Windows it found no layer and passed without checking anything.

## [0.20.2] - 2026-11-25

### Fixed

- `isConnectionLossError` (and so `txLandedAfterError`) now reads polkadot-api's
  `ChainHead disjointed` and `ChainHead stopped` as a lost connection, not a rejection.
  They are how a submit most often loses its watch, and a host that recovers a submit by
  polling whether it landed gave up on them at once and reported a failure, though the
  transaction may have landed.
- `client.staking`'s submits count as a transaction in flight too, as every other pallet
  module's do since 0.20.1, so the provider gives them the longer tolerance.

## [0.20.1] - 2026-11-25

### Added

- `ClientProviderConfig.unresponsiveAfterMs` (default 30 s): how long heartbeat probes must
  keep failing, from the first failed one, before the provider tears the client down.
  Tripled while a transaction is in flight.
- `SubstrateClient.trackTx(promise)` is public: it counts a submit made outside the client
  as in flight until it settles.

### Changed

- `OrbinumClientProvider` no longer tears the client down after two failed probes in a
  row. A node that stalls for 10–15 s fails two probes 5 s apart, and the teardown
  rejected every read and transaction in flight with `ChainHead disjointed` though the
  socket was still open. The client now survives any stall shorter than
  `unresponsiveAfterMs`, and a probe still pending when the next tick comes is not sent
  again.
- Every pallet module's submit (`balances`, `nominationPools`, `privateStaking`,
  `shieldedPool`, signed or unsigned) now counts as a transaction in flight, from
  building the tx to its result. Before, only `SubstrateClient`'s own submits did, so
  the provider applied the longer tolerance to almost no transaction.

## [0.20.0] - 2026-11-23

For runtime spec 25.

### Added

- Private calls: `BoundAction` gains `{ type: 'PrivateCall', value: PrivateCallRequest }`
  (variant 1 of the runtime's `BoundAction`). A request carries a deadline, a gas limit,
  up to 8 steps (`PrivateCallStep`: a 20-byte `target`, calldata `input` and the ORB
  `value` sent), the least ORB that must come back (`minReturn`) and the one-time key and
  blinding of the note minted with what the executor holds after the steps.
  `encodeBoundAction`, `boundActionArg`, `decodeBoundAction` and `boundSpendDigest` take it;
  its encoding matches the runtime's vector (`the_action_encodes_as_clients_hash_it`).
  `client.shieldedPool.boundSpend` submits it as any bound spend, refusing an asset other
  than ORB and steps that send more than the amount.
- `PRIVATE_CALL_EXECUTOR` (`H160("orbinum/private-call")`) and
  `PRIVATE_CALL_EXECUTOR_ACCOUNT_ID`, the spend's recipient; `PRIVATE_CALL_MAX_STEPS` and
  `PRIVATE_CALL_MAX_INPUT`.
- `privateCallIntrinsicGas(steps)`: 21 000 per step and 4 or 16 gas per calldata byte. The
  runtime refuses a gas limit below it, so the fee grows with the call's size.
  `privateCallMinFee(gasLimit, gasPrice, minSpendFee)`: the fee floor, the whole gas limit
  at the price on top of `MinSpendFee`.
- `assertPrivateCallTerms(terms, where, amount?)`: what the runtime refuses of a call's
  terms (deadline, gas limit, steps, `minReturn`), before a proof is paid for and before
  a key is reserved for its output; `assertPrivateCallRequest` adds the key and blinding.
  `PrivateCallTerms` is the request without them.
- `assertBoundAction(action, where, amount?)`: what the runtime refuses of any bound
  action; `client.shieldedPool.boundSpend` runs it.
- `simulatePrivateCall(evm, steps, amount)`: each step as an `eth_call` from the executor
  holding `amount` (a state override), with its return data or the node's error. Steps
  are simulated one by one on the same state, not in sequence.
- `PRIVATE_CALL_MAX_GAS` (18 750 000, a quarter of a block's gas): `assertPrivateCallRequest`
  refuses a gas limit above it, as the runtime does.
- `estimatePrivateCallGas(evm, steps, amount)`: the least gas each step succeeds with from
  the executor holding `amount`, searched over `eth_call`'s gas (`eth_estimateGas` takes no
  state override); within 1/64 above the least. `privateCallGasLimit(stepGas)` turns it
  into the call's gas limit: the runtime shares the limit by a bound on each step's gross
  gas, so every step but the last counts its gas and a quarter more.
- A private call's fee is split by the runtime: its gas goes to the era fee pool and
  `FeeCredited` carries only the rest. `privateCallMinFee` is unchanged.
- `EVENT_FIELDS.PrivateCall.Executed`: `success`, `gas_used`, `value`, `commitment`.
- `privateCallOutcome(events)`: a block's `PrivateCall.Executed` as `{ success, gasUsed,
  value, commitment }`, by field name or position; null without one.

### Changed

- `BoundAction` is a union of `PrivateStaking` and `PrivateCall`: code that reads
  `action.value.value` must narrow on `action.type` first.
- A bound action's integer errors name the type: `expected a uint32`, `a uint64`,
  `a uint128`; a private staking minimum names its field (`minShares`, `minValue`).

## [0.19.0] - 2026-11-22

For runtime spec 25.

### Changed

- `PrivatePoolQuote` gains `uncompounded`: the private member's rewards not compounded
  yet, pending in the pool or paid to its free balance (less its existential deposit,
  `Escrow` and `EntryEscrow`). `readPrivateQuote` reads them (`NominationPoolsApi.pending_rewards`,
  `System.Account`, `Balances.ExistentialDeposit`). They belong to the minted shares:
  `privateShareValue`, `privateSharesFor` and `privateMinFeeShares` price on
  `netValue + uncompounded` (`privateOwnedValue`, new), as spec 25 does.
- `privateExitValue` and `privateExitRefusal` follow spec 25's exit: its bonded part, under
  the same rules as before (join minimum, dust sweep, nominator minimum, `MaxUnbonding`),
  plus its part of the rewards not compounded yet; an exit taking every minted point
  takes every reward. The sweep values the other shares on `netValue + uncompounded`.
- `readNominatorUnbondDuration` and `readStakingConfig` read the unbonding the runtime
  works out each era (`EraPruning.FastUnbond`): the fast unbond only once no era a slash
  can still reach had nominators slashable, the full bonding duration otherwise (or when
  it was worked out for another era or bonding duration). The constant
  `Staking.NominatorFastUnbondDuration` is no longer read.
- The shared signed-text vectors (`tests/fixtures/ed25519_text_vectors.json`) are the
  runtime's for spec 25: the signed payload carries `spec_version`.
- `MIN_SPEC_VERSION` is 25: the reads above need spec 25's storage. The event field
  names are spec 25's, unchanged from spec 24.

## [0.18.3] - 2026-11-20

### Added

- `OrbinumClientProvider` reports a socket that reopens under the live client. PAPI
  reconnects its WebSocket on its own after a drop too short for the heartbeat to notice,
  and nothing reported it: the node could restart, even on another build, with the
  provider still `'connected'` throughout. Listeners now hear `'connected'` again with
  `resumed: true`, and the status does not change. A host that checks something about the
  node on connect (its version, its chain) checks it again then.
- `onSocketReopen` on `OrbinumClient.connect` and `SubstrateClient.connect`: called each
  time the socket opens again after the first open.

## [0.18.2] - 2026-11-19

### Fixed

- A connection to a distant or busy node no longer restarts its handshake every 5 s. PAPI's
  WebSocket provider gives a socket 5 s to open and otherwise drops it and opens another
  from scratch, so a node whose handshake took longer was never reached and every read
  waiting on the client failed after `connectTimeoutMs`. `SubstrateClient.connect` now
  gives the socket the whole connect timeout (15 s by default).

### Changed

- `pools.pool(id)` reads everything at once: the pool's bonded and reward accounts are
  derived from its id, as the pallet does (`poolAccounts`), instead of asked for with the
  `pool_accounts` runtime call before the nominations and the reward balance could be read.
  One round trip instead of two per pool. `pools.pendingSlashes` and the bonded account a
  `nominate` checks are derived the same way.

## [0.18.1] - 2026-11-19

Event field names for runtime spec 24. Types only: `MIN_SPEC_VERSION` stays 22, so this
release works against spec 22 to 24 chains alike (a field a runtime does not emit simply
reads as absent).

### Changed

- `EVENT_FIELDS` regenerated from runtime spec 24 (`EVENT_FIELDS_SPEC` 24, was 22).
  `PrivateStaking.Entered`, `Exited`, `EntrySettled`, `EntryRefunded` and `ExitSettled`
  name the entry's or exit's one-time `owner_pk`, and `Compounded` the share `value` and
  `supply` after the era. Also picks up spec 23's `ShieldedPool.TaggedMemosScheduled`
  (`from`) and `TaggedMemosActivated` (`from_leaf`), missing from the spec 22 list.

## [0.18.0] - 2026-11-17

### Added

- The memo format byte (`MEMO_FORMAT_OFFSET`, `MEMO_FORMAT_TAGGED`, `MEMO_FORMAT_HANDSHAKE`,
  `MEMO_TAG_OFFSET`, `MEMO_TAG_SIZE`, `memoFormatOf`, type `MemoFormatByte`): nonce byte 1
  says how a memo's owner finds it, by trial ECDH (HANDSHAKE) or without one (TAGGED). The
  chain enforces it from `ShieldedPool.TaggedMemosFrom` on. `memoFormatOf` is null for
  anything but a full 180-byte `Uint8Array`, as the pallet reads it.
- `shieldedPool.taggedMemosFromLeaf()` / `readTaggedMemosFromLeaf`: the first leaf under that
  rule, or null while none is recorded (also on a runtime without the item, or when the read
  fails). A value that is not a u32 throws rather than becoming a leaf index.

### Changed

- `MemoFormat.dummy()` carries the TAGGED format byte (was all zeros), so the chain still
  accepts it once the format is enforced.

## [0.17.0] - 2026-11-15

`@orbinum/protocol` becomes the one client every Orbinum program shares: the formulas
a wallet and a verifier must agree on, the accounts, errors and events of every
pallet, and the decoders the indexer and explorer used to keep their own copies of.

### Added

- **One definition of every verified formula**, previously duplicated byte for byte
  in `@orbinum/wallet-sdk`: `noteCommitment`, `ownerPkPoint`, `stealthScalar`,
  `stealthOwnerPk`, `isOwnedBy`, the `sourcePk` wire format (`SENDER_PSEUDONYM_MAX`,
  `isValidSenderPseudonym`, `encodeSenderPseudonym`, `encodeSenderAddress`,
  `decodeSenderClaim`, `claimedViewingKey`, `SenderClaim`),
  `deriveSenderAddressBlinding` / `SenderAuth`, `senderAddressClaim`,
  `encodePrivacyAddress` / `decodePrivacyAddress`, `memoEncryptionKey`, `memoViewTag`,
  `memoEphPk`.
- **Typed refusals:** `ProtocolRefusal` (`call`, `reason`, `detail`) for every
  pre-flight refusal of Staking, NominationPools and PrivateStaking (messages
  unchanged), and `protocolRefusal(error)`.
- **Errors:** `dispatchErrorPath`, `parseModuleError`, `classifyTxError` /
  `TxErrorKind`, `extractTxHash`, `transactionFeePaid`.
- **Submission:** `TxResult.fee` (the inclusion's `TransactionFeePaid`) and
  `SubmitOptions.onSigned(txHash)`.
- **Accounts:** `ORBINUM_SS58_PREFIX`, `solanaToSs58`, `ss58ToSolana`,
  `isPalletAccount`, `ORBINUM_PALLET_IDS`, `palletAccountId`, `palletSubAccountId`,
  `SHIELDED_POOL_ACCOUNT`, `ISMP_TREASURY_ACCOUNT`, `privateShareAssetMetadata`.
- **Runtime event fields:** `EVENT_FIELDS` (every pallet's events and field names,
  generated from spec 22 metadata by `npm run gen:events`), `EVENT_FIELDS_SPEC`,
  `eventFieldNames` and the types `RuntimePallet`, `RuntimeEvent`, `EventFieldName`,
  `EventFields`: a consumer reading a field the runtime does not declare fails to
  compile.
- **Decoders:** `auraSlot` / `authorFromSlot`, `timestampFromExtrinsics`,
  `decodeBoundAction`, `decodeShieldBatchOperation`, `insertedLeaves` (moved from
  wallet-sdk), `mintedLeaves` / `MintedLeaf` (a block's `NoteMinted` notes),
  `decodeSessionKeys`, `parseTransactionText`, `shieldTextLines`,
  `formatPercent`, `POST_REQUEST_HANDLED_TOPIC` / `postRequestHandledRelayer`.
- **EVM token standards:** `ERC_EVENT_TOPICS`, `ercEventName`, `ERC_SELECTORS`,
  `decodeAbiString`, `decodeAbiUint`, `encodeAbiUint256`, `encodeAbiAddress`,
  `decodeTokenTransfers` (ERC-20, ERC-721, ERC-1155 single and batch);
  `decodePrecompileCalldata` reads Balances `transfer` / `transferKeepAlive`.
- **Client:** `client.balances` (`BalancesModule`: `account`, `transferKeepAlive`);
  `ZkVerifierModule.verificationStats` / `allVerificationStats` / `proofSystem`;
  `ShieldedPoolModule.treeSize` / `leaf`; `poolDepositorMinBond`, `poolUnbondCap`.
- **Subpaths:** `@orbinum/protocol/browser` and `@orbinum/protocol/internal`.

### Changed (breaking)

- Browser extension helpers left the root: `hasInjectedExtensions`,
  `getInjectedExtensions`, `connectInjectedExtension`,
  `getSubstrateSignerFromExtension`, `SignPayload`, `SignRaw` are
  `@orbinum/protocol/browser`.
- Curve and memo internals left the root: `fastMulBase`, `fastMulPoint`,
  `secretMulPoint`, `isInPrimeSubgroup`, `MemoFormat`, `bytesToBjjScalar` are
  `@orbinum/protocol/internal` (for `@orbinum/wallet-sdk`; no compatibility promise).
- `mapZkEventData` returns amounts as decoded instead of formatted ORB text, and
  takes the event's pallet (`mapZkEventData(method, data, section?)`), which tells the
  two `Executed` events apart.
- `EvmExplorer.getBalance` returns wei as `bigint`.
- `decodePaymentAddress` also returns `viewingPublicKey`, and reads upper-case hex
  fields as the same address, in lower case.
- `extractAuthorFromLogs` (and `SubstrateClient.extractAuthorFromLogs`) is removed: it
  read the Babe layout and returned null for every Orbinum block.

### Fixed

- `SubstrateClient.getBlock` names the block author: the session validator its Aura
  slot falls on.
- Layers point one way (`foundation → protocol → chain`), enforced by a test:
  `commitmentLeafIndexKey` and the busy classifier moved down to `protocol/`,
  `jsonRpcHttp` up to `chain/rpc/`.
- The sender-address claim multiplies the recipient's viewing key in constant time
  (`secretMulPoint`).

## [0.16.0] - 2026-11-15

### Added

- **`metadataCache`** on `OrbinumClientProvider`, `OrbinumClient.connect` and
  `SubstrateClient.connect`: a `MetadataCache` (`get`/`set` by the runtime's code hash)
  keeps the runtime metadata — hundreds of KB — between connections, so a reconnect or a
  page load downloads it only when the runtime changed. A failing cache reads as a miss
  and never fails the connection (`guardedMetadataCache`).
- **Private staking (runtime spec 22).** Nomination pools joined with shielded notes:
    - `client.privateStaking` (`PrivateStakingModule`): `pool(id)`, `pools()`,
      `poolOfAsset(assetId)`, `minEntry()`, `quote(id)`, `exitUnbondingEras()`, `memberAddress(id)`,
      `entryRefusal(id, amount)` (also a pool slashed past `MaxPointsToBalance`, the
      member limits and a full entry queue for the era), `exitRefusal(id, shares, fee, minValue)` and
      `setPrivate(id, enabled, signer)` — the root opens or closes its pool to private
      entries (exits never close). Refused before signing when the signer is not the
      root, the pool is destroying or its private side wound down (opening) or was never
      opened (closing).
    - `privateExitRefusal(state, shares, fee, minValue)` and `privateExitValue(quote,
      shares, fee)`: what an exit is paid and why the chain would refuse it, as
      `check_redeem` decides — the join minimum (unless the rest is dust), a nominating
      pool's nominator minimum, room for an unbonding chunk and `min_value` against
      the payout. An exit leaving only its own fee's shares takes everything but what
      the fee is worth.
    - Share pricing as the runtime rounds it, never above pro rata (a price below one,
      after a slash): `privateShareValue(quote, shares)`,
      `privateSharesFor(quote, value)` (an estimate: an entry is priced once its era
      compounds) and `privateMinFeeShares(quote, minSpendFee)`, the fee floor of a spend
      of the pool's share asset.
    - `privateMemberAccountId(id)` / `privateMemberAddress(id)`: the pool's private
      member, the account a bound spend into it pays; `privateMemberPoolId(account)`
      the other way.
- **`poolAccounts(id)` and `poolOfBondedAccount(account)`** — a pool's bonded and reward
  accounts as the pools pallet derives them (`POOLS_PALLET_ID`, or the
  `NominationPools.PalletId` constant).
- **`StakingConfig.nominatorUnbondDuration` and `nominatorsSlashable`** — eras a
  nominator's or pool member's unbonded stake stays locked (the fast unbond while
  nominators are not slashable), and whether they share slashes; `bondingDuration` is a
  validator's.
- **`isPunycodeUrl(url)`** — whether a pool link's host is internationalized (`xn--`), so a
  client can warn that it may imitate another site's name.
- **`NominationPoolsModule.createWithPoolId`, `adjustPoolDeposit` and `applySlash`, and
  `StakingModule.payoutStakersByPage`** — the remaining text-signable pool and staking
  calls. `createWithPoolId` is refused before signing for an id in use or never issued.
- **`POOL_REJECTIONS` and `poolRejectionName(raw)`** — the unsigned spend admission codes
  by name (`InvalidAction` for a refused bound action).
- **`ShieldedPoolModule.boundSpend(params)`** — `ShieldedPool.bound_spend`, submitted
  unsigned: an unshield proof whose recipient is the action's executor and whose
  `memo_hash` commits to the action (`BoundSpendParams`). Refused before building the
  tx when an action key is zero, not 32 bytes or not a field element.
- **`boundSpendDigest(genesis, action, changeMemo)`** and **`encodeBoundAction(action)`**
  — the proof's `memo_hash` and the action's SCALE encoding, byte for byte as the
  runtime computes them (`BoundAction`, `PrivateStakingAction`).
- **`BoundSpentEvent` and `NoteMintedEvent`** in `ShieldedPoolEvent`; `mapZkEventData` maps
  `BoundSpent` and `NoteMinted`, and `mapExtrinsicArgs` maps `bound_spend` (with its action).
- **`InvalidBoundAction`, `AssetManagedByPallet` and pool code 14 (`INVALID_ACTION`)**
  are classified (`shape`, `asset`, `shape`).
- **`NominationPoolsModule.updateRoles(id, roles, signer)`** — the root hands a
  pool's roles to other accounts. `PoolRolesUpdate` per role: an address (SS58, or EVM
  as its mapped account) to set, `null` to remove, left out to keep. Refused before
  signing when the signer is not the root, the pool does not exist, nothing changes or
  an address is invalid.
- **`NominationPools.update_roles` is text-signable**, as runtime spec 22 renders it:
  the pool, then each role as `keep`, `remove` or its account. EVM and Solana roots
  sign it from spec 22; spec 21 still refuses it (`BadProof`). Pinned by the shared
  vector `pools_update_roles`.
- **`NominationPoolsModule.setMetadata(id, profile, signer)`** — the root or bouncer
  sets the pool's name and one link, written as `name` or `name\nurl`
  (`encodePoolMetadata`). The name is ASCII letters and digits in words one space
  apart (up to 64): no emoji, accents or look-alike letters. The link is one plain
  `https` URL (lowercase host, no port or credentials). The runtime filters any other
  metadata; refused here before signing too (`poolProfileRefusal`), as when the signer
  is neither role.
- **`PoolSummary.name` and `PoolSummary.url`** — the profile read back
  (`parsePoolMetadata`), each kept only when it meets that rule; `decodePoolProfile`
  reads metadata bytes exactly as the runtime does.
- **Every pool role's call is text-signable**, as runtime spec 22 renders it:
  `set_metadata` (the pool, its name and its link, shown as written),
  `create_with_pool_id`, `adjust_pool_deposit` and `apply_slash`. The shared
  vectors now carry an EIP-191 signature for every staking role's call, which
  the EVM suite reproduces byte for byte.
- **`PrivateStaking.set_private` is text-signable**, as runtime spec 22 renders it:
  the pool, then `private members: on|off`. A pool root opens its pool to members
  who join with shielded notes. Pinned by the shared vector
  `private_staking_set_private`.
- **Payment verification from the payer's proof, with the recipient's public
  address only** — no secret on the server:
    - `verifyPaymentProof(proof, { address, tree, expected })`: checks that the
      `orbproof1:` proof's note is a payment to `address` that the recipient's
      wallet opens and can spend, of exactly the expected asset and amount, and
      that it is in the note tree. Reasons: `invalid-proof`, `wrong-asset`,
      `wrong-amount`, `not-on-chain`; a node that cannot answer throws.
    - `checkPaymentProof(proof, { address, expected })`: the same offline, for
      a caller that asks the node itself.
    - `encodePaymentProof` / `decodePaymentProof` (`orbproof1:` — commitment,
      memo and ephemeral only, nothing unchecked to key an order on; checksummed,
      canonical lowercase so one payment has one `commitmentHex`) and
      `decodePaymentAddress` (an `orbpriv3:` address with its points; refuses
      off-curve owner keys and viewing keys outside the prime subgroup).
    - Accepted only if the proof's ephemeral key is the memo's (`[ephSk]·B`),
      so the server reaches the shared secret the recipient's wallet reaches;
      the memo's view tag must match, so the wallet's scanner finds the note. A
      sender named by address is refused: only the viewing key proves that
      claim. Untrusted input never throws; a misconfigured address or
      expectation throws `TypeError` before the node is queried.
  Pinned to the wallet by vectors from real notes (`tests/vectors/payment-proof.json`).
- **Payments are confirmed in a finalized block by default.**
  `verifyPayment` and `verifyPaymentProof` take `finality: 'finalized' | 'best'`
  (default `finalized`) and report a payment that has landed but is not final
  as `not-final`. `PrivacyModule.getFinalizedLeafIndex(commitmentHex)` reads
  `ShieldedPool.CommitmentToLeafIndex` at the finalized head
  (`privacy_getMerkleProofByCommitment` only answers from the best block, which
  a reorganisation can revert); `commitmentLeafIndexKey` builds that storage
  key for callers outside Node, and the WASI module returns it as
  `storageKey`. A `NoteTreeLookup` without `getFinalizedLeafIndex` now needs
  `finality: 'best'` (TypeError otherwise); `client.privacy` has it.
- `secretMulPoint(point, scalar)`: variable-point multiplication whose steps
  do not depend on the scalar. Opening a payment slip, a memo or a sender
  claim with a viewing key now uses it, so a caller submitting slips to a
  verifier cannot time the key out of it (`fastMulPoint` stays for public
  scalars).
- `orbinum-verify.wasm`, attached to every GitHub release: `checkPaymentProof`
  as a WASI command — JSON on stdin, JSON on stdout — for backends that are not
  on Node (Python, Go, PHP… through any WASI runtime). Built with Javy (pinned
  and checksum-verified, `scripts/install-javy.sh`); CI runs it against the
  same vectors as the TypeScript (`pnpm build:wasm`).

### Changed

- **`MIN_SPEC_VERSION` is 22**: private staking, bound spends and their signed texts.
- **`parsePoolMetadata` follows `decodePoolProfile`**: metadata the runtime's rule refuses
  (a bad link, a third line) is no profile, as the indexer and the signed text read it.
  `decodePoolProfile` keeps a leading BOM, so it refuses it as the runtime does.
- **`encodeBoundAction` / `boundSpendDigest` check the action** (32-byte non-zero field
  keys, a u32 pool, a u128 minimum) before any proof is built.
- **The metadata cache is scoped to the endpoint** (`guardedMetadataCache(cache, scope)`):
  metadata one node served is never used for another.
- `OrbinumClientProvider` clears its liveness probe's timeout and ignores a probe of a
  client torn down meanwhile.
- **`bound_spend` is refused by every signer**, like `unshield` and `private_transfer`
  (`assertNotSignedSpend`).
- **`verifyPayment` returns the commitment in canonical lowercase**: a payer
  could reseal one slip with its commitment in another letter case and get a
  second `commitmentHex` string past a case-sensitive unique constraint.
- **`verifyPayment` refusals carry no `payment`** (`PaymentVerification` lost
  the field on `ok: false`): a slip's fields are public on chain, so whoever
  submits slips could have used a slip endpoint to decrypt the recipient's
  incoming notes. Its docs now say it plainly: a slip proves a note to you
  exists, not who made it — settle orders from the public with proofs.
- Ephemeral keys in slips and memos must be in the prime subgroup: a
  mixed-order key `P + T` would leak the viewing secret mod 8 through which of
  eight answers opens.
- The WASI module requires `assetId` (no silent native default).
- Releases attach the `orbinum-verify.wasm` CI built and tested (not a rebuild),
  with a GitHub build-provenance attestation for every asset; the npm package
  is published with provenance. Workflow actions are pinned by commit SHA.
- `decodePaymentSlip` / `openPaymentSlip` return null for non-string or
  non-byte input instead of throwing.
- The last decoded address and owner key are cached (one entry): a garbage
  proof no longer costs two full-width subgroup checks.
- **`verifyPayment` no longer returns the slip's `txHash` or leaf index** (new
  `VerifiedPayment` type): both are stated by whoever sealed the slip and are
  not checked, so a payer could reseal one slip with another `txHash` and a
  backend keying orders on it would be paid twice. The leaf index comes from
  the node. A payment is its `commitmentHex`. `readPaymentSlip` still reports
  them, marked unverified.
- `poseidon-lite` is imported per arity (`poseidon-lite/poseidon2`,
  `/poseidon4`), so a bundler no longer pulls all sixteen Poseidon variants
  (~800 kB) into an app that uses this SDK.

### Fixed

- **`OrbinumClientProvider.reset()` cancels an attempt in flight.** The attempt used to
  land after the reset and bring the provider back `connected` with a client nobody owned,
  while a fresh caller opened a second one: two WebSockets, each downloading the metadata.
  A listener that asks for the client on `connecting` now awaits that attempt too; a
  caller that was awaiting the cancelled attempt gets `ConnectionSupersededError`, its cue
  to ask for the client again.

## [0.15.0] - 2026-11-08

### Added

- `client.staking` (`StakingModule`), for runtime spec 21:
    - **Reads:** `account`, `config`, `admission`, `eraPoints`, `exposure`,
      `nominatorsOf`, `nominationsQuota` and `pendingPayouts`. The last two go
      through the `StakingApi` runtime API.
      `config` also returns `activeEraStartMs`, the active era's start, and
      `maxCommission`, the on-chain commission ceiling (`Staking.MaxCommission`,
      set by governance; `PERBILL`, 100 %, when there is none).
    - **Calls:** `bond`, `bondExtra`, `unbond`, `rebond`, `withdrawUnbonded`,
      `setPayee`, `nominate`, `validate`, `chill`, `kick`, `payoutStakers`,
      `setKeys`, `purgeKeys` and `deregisterValidator`.
    - **Automatic payment:** `autoPayout()` reads what the chain pays on its own
      each era (`pallet-auto-payout`): the era being paid and its progress, the
      queued eras, and whether governance paused it.
      `paidAutomatically(era, status)` tells which pending eras still need a
      manual claim.
    - Built on `pallet-staking-async`: `account` has no slashing spans (the pallet
      keeps none), and `withdrawUnbonded(signer)` takes no count; it sends the
      deprecated `num_slashing_spans` as 0.
    - Arguments are checked before signing: amount, at most 16 targets with no
      duplicates, session keys with their proof, and a commission within the
      on-chain ceiling (`validate` reads `Staking.MaxCommission` at the best
      block; the runtime has no fixed ceiling).
    - `nominate` refuses a target that is not a validator candidate
      (`Staking.Validators`, best block): the chain accepts any account, and that
      share of the stake would back no one.
    - `account`, `admission` and `pendingPayouts` read the best block, so a
      transaction the user just made shows at once.
- `client.pools` (`NominationPoolsModule`), for runtime spec 21's nomination
  pools (`pallet-nomination-pools` over `pallet-delegated-staking`: members' funds
  stay in their accounts, held as a delegation to the pool):
    - **Reads:** `config` (minimum bonds, limits, `GlobalMaxCommission`,
      counters, total value locked), `pools` (every pool with its state, points,
      roles, commission and name), `pool(id)` (also its bonded and reward accounts
      from `NominationPoolsApi.pool_accounts`, balance, nominations and reward
      totals), `member(account)` (points, active and total balance, unbonding
      chunks, pending rewards, claim permission), `pendingRewards(account)` and
      `pointsToBalance(id, points)`. Pool and member reads use the best block.
    - **Calls:** `join`, `bondExtra` (free balance or rewards), `bondExtraOther`
      (rewards), `claimPayout`, `claimPayoutOther`, `unbond`, `withdrawUnbonded`,
      `poolWithdrawUnbonded`, `create`, `nominate`, `setState`, `chill` and
      `setClaimPermission`: the pool calls the ed25519 and EVM text signers
      accept. Metadata and role changes are not wrapped.
    - **Commission (pool root):** `setCommission(id, { commission, payee } | null)`,
      `setCommissionMax(id, max)`, `setCommissionChangeRate(id, { maxIncrease,
      minDelay })`, `claimCommission(id)` and
      `setCommissionClaimPermission(id, permission | null)`, rates in `Perbill`
      parts. Each reads the pool, `GlobalMaxCommission` and the best block first
      and refuses, by the chain's error name, what the chain would refuse: a
      signer that is not the root (or not allowed to claim), a rate above the
      pool's or the global max, a max above the current one, a looser change
      rate, an increase larger than `maxIncrease` or sooner than `minDelay`
      blocks after the last change, and a claim with nothing pending or no
      payee. The rules are exported (`setCommissionRefusal`,
      `setCommissionMaxRefusal`, `setCommissionChangeRateRefusal`,
      `setCommissionClaimPermissionRefusal`, `claimCommissionRefusal`,
      `canClaimCommission`, `isThrottled`, `unthrottledFrom`,
      `effectiveCommission`, `claimableCommission`), with the types
      `CommissionContext`, `CommissionRefusal`, `CommissionChangeRate`,
      `CommissionClaimPermission` and `NewPoolCommission`.
    - `PoolCommission.throttleFrom` (the block the change rate counts from) and
      `Pool.rewards.commissionClaimable` (what `claimCommission` would pay now,
      unrecorded rewards included).
    - Arguments are checked before signing: positive amounts, `u32` pool ids,
      SS58 or hex accounts, known states and claim permissions, and at most 16
      distinct `nominate` targets. `nominate` refuses a target that is not a
      validator candidate, as `staking.nominate` does.
    - Types: `Pool`, `PoolSummary`, `PoolMember`, `PoolsConfig`, `PoolRoles`,
      `PoolCommission`, `PoolUnbondingChunk`, `PoolState`, `ClaimPermission`,
      `PoolBondExtra`, `CreatePoolParams`.
- `SubmitOptions.resolveAt: 'best'`: resolves a signed transaction once it is in
  a best block, with its dispatch result, a few blocks before finalization (the
  default, unchanged). `onFinalized` then reports finalization as well, so a
  caller can read again in case that best block was reorged away. Settles on polkadot-api 3's
  `inBestBlock` event (and the earlier `txBestBlocksState`). `onReorg` reports, after
  resolving, the tx leaving the best chain (`notInBestBlock`; it may come back) or its
  tracking being lost (a stream error; it may still land), and passes the error only
  when the tx is invalid on the finalized chain (`InvalidTxError`; it will not land).
- Validator admission, mirrored from the runtime so a client can say why
  `staking.validate` would be refused before anyone signs:
    - `candidacyChecklist` and `firstCandidacyFailure` check in the runtime's order,
      the commission against `config.maxCommission`;
    - `candidacyRejection` maps the pool's `Custom(1..8)` to `CANDIDACY_REJECTIONS`
      (7, `TooManyCandidates`: the candidate list is full; not an account
      condition, so not in the checklist; 8, `SessionKeysInUse`: `session.setKeys`
      or `purgeKeys` from a validator of the current or queued session, whose keys
      an equivocation is proven against: it rotates them once out of the set);
    - also `minSelfBond` and `isBanned`. `Admission.openFloor` is the open-mode
      self-bond floor of the runtime read (`openModeMinSelfBond(specName)`: 1 000 ORB on
      `orbinum-fast`, 100 000 ORB otherwise), which `candidacyChecklist` uses and
      `minSelfBond` takes as its third argument.
- `OperatorNode`: connects to the validator's own node and checks it is on the
  same chain. `rotateKeysWithOwner(stash)` returns `{ keys, proof }` for `setKeys`,
  and `hasSessionKeys` checks the keystore. Only those two RPC methods are called;
  it never sends a seed.
- `getEcdsaTextSigner(evmAddress, personalSign)`: the `SubstrateSigner` of an EVM
  account (MetaMask and similar), for runtime spec 21. The wallet signs the same
  readable text as an ed25519 account with `personal_sign` (EIP-191). The runtime
  checks it as `EcdsaText` (`0x05`) for the account the address maps to
  (`[h160 ‖ 0x00×12]`). Before anything is sent, the signature is recovered locally:
  `v` 27/28 is normalised, and a high `s` or another address is refused
  (`recoverEip191`, `eip191Message`, `TAG_ECDSA_TEXT`). The EIP-191 prefix carries the
  text's UTF-8 byte length. The shared vectors carry deterministic signatures over
  Alith's key, one over a text with multi-byte characters, which the tests reproduce
  byte for byte.
- `pools.pendingSlashes(id)`: deferred slashes (`Staking.UnappliedSlashes`) that will
  reach the pool when they apply, which every member then shares, including one who
  joins now (`PoolPendingSlash`); those `Staking.CancelledSlashes` covers are left out.
- `paidAutomatically(era, status, validator?)`: with a validator, false once the
  payment cursor passed it (a reward still pending there was skipped and needs a
  claim), and false for an era within `ExpiryMargin` eras of leaving staking's history
  (`AutoPayoutStatus.safeFrom`), which the chain may drop unpaid. `AutoPayoutStatus.paying`
  lists the era's `validators` in payment order and the `next` page to pay.
- `claimableEras(config)`: the eras `payoutStakers` still pays, from `plannedEra -
  historyDepth` to `activeEra - 1`.
- `Admission.now` is the block a transaction sent now is checked in (best + 1), so a
  ban ending there no longer shows as in force.
- Constants: `MAX_NOMINATIONS`, `OPEN_MODE_MIN_SELF_BOND`,
  `FAST_RUNTIME_OPEN_MODE_MIN_SELF_BOND`,
  `PERBILL`, `ERA_FEE_POOL_ACCOUNT` (`orb/feep`) and `GOVERNANCE_ACCOUNT`
  (`py/trsry`).

### Changed

- **Breaking:** `MIN_SPEC_VERSION` is 21. `OrbinumClient.connect` refuses older
  runtimes: their staking, pools and text signatures differ from what this
  version encodes.
- **Breaking for staking texts:** the ed25519 text signer now shows the parameters
  of staking calls, matching runtime spec 21:
    - amount and reward destination for `bond`;
    - amount for `bond_extra`, `unbond` and `rebond`;
    - destination for `set_payee`;
    - every target for `nominate`;
    - commission and block for `validate`;
    - validator and era for payouts.

    The text no longer names only the call, so a site cannot get a bond with
    someone else's payee signed blind. New shared vectors are in
    `tests/fixtures/ed25519_text_vectors.json`, and `formatPercent` is exported
    from the summary.

- **Breaking for every text signature** (ed25519 and EVM), matching runtime spec 21:
    - every text gains `expires: never` or `expires: within {period} blocks`,
      then `nonce: {n}`, before the tip. `summaryLines` takes the payload's era
      bytes and nonce as fourth and fifth arguments;
    - `ShieldedPool.shield` shows the fingerprints of its commitment and memo
      (`commitment: 0x{first 8 bytes}…{last 8 bytes}`, `memo:` over
      `blake2_256(memo)`), so the app can show the same values next to the wallet
      prompt;
    - `System.remark` shows its length and fingerprint, `Balances.transfer_all`
      shows `keep alive`, and `Staking.payout_stakers_by_page` shows `page`;
    - nomination pool calls are text-signable with their parameters: `join`,
      `bond_extra`, `bond_extra_other`, `claim_payout`, `claim_payout_other`,
      `unbond`, `withdraw_unbonded`, `pool_withdraw_unbonded`, `create`,
      `nominate`, `set_state`, `chill` and `set_claim_permission`;
    - the pool commission calls are text-signable with every parameter:
      `set_commission` (`pool`, `commission: {percent}` and `payee: 0x…`, or
      `commission: none`), `set_commission_max` (`max commission`),
      `set_commission_change_rate` (`max increase`, `min delay: {n} blocks`),
      `claim_commission` (`pool`) and `set_commission_claim_permission`
      (`permission: permissionless`, the account, or `root only`). Bytes the
      runtime would not decode (a `Perbill` above 100 %, an unknown variant, a
      wrong length) are refused. Metadata and role changes stay refused.

    `textFingerprint`, `textHashFingerprint` and `textExpiry` are exported. Texts
    rendered by an older version fail as `BadProof` on spec 21.

### Security

- **Text signers refuse calls the runtime does not accept as text.** In spec 21,
  `Ed25519Text`, `Ed25519WrappedText` and `EcdsaText` verify only for calls whose text
  shows every parameter that moves value or authority. Other calls, such as `EVM.call`
  or `Balances.burn`, would show only their name. The ed25519 and EVM signers now throw
  (`assertTextSignable`, `isTextSignable`) before the wallet is asked to sign one. The
  shared vectors carry the runtime's verdict per call, and the tests compare it; they
  cover every signable staking, session and validator-set call (`bond_extra`, `rebond`,
  `withdraw_unbonded`, each `set_payee` destination, `purge_keys`,
  `deregister_validator`) and pools `bond_extra` from rewards. `Session.set_keys` shows the keys and `Staking.kick` the nominators; lists are capped
  at `MAX_LISTED_ACCOUNTS` (16).
- **Raw `Ecdsa` (`0x02`) no longer verifies on spec 21**: it signed
  `blake2_256(payload)`, a digest a wallet, MPC or KMS could be handed blind. EVM
  accounts sign only the text (`EcdsaText`); this package never produced `0x02`.
- **Fingerprints are 8 + 8 bytes** (`textFingerprint`, `textHashFingerprint`):
  128 bits, so no lookalike commitment, memo or remark can be searched for. The
  signed text shows the nonce, so a replayed or queued transaction of the same call
  reads differently.
- **EVM accounts are shown as their address in the signed text**: an account
  `[address | 0x00×12]` (recipients, reward destinations, members, pool roles,
  validators, payees) is written as its 20-byte address (`0x` + 40 hex), the way a
  MetaMask user knows it; any other account stays in full (`0x` + 64 hex). An account
  that shares an EVM address's first 20 bytes no longer reads like it. Session keys
  stay in full. Shared vectors `transfer_to_evm_account` and
  `transfer_to_evm_lookalike`.
- **`OperatorNode` connects only to loopback URLs** (`isLoopbackNodeUrl`: `ws://` or
  `wss://` on `localhost`, `127.0.0.1` or `[::1]`, with no credentials). Session keys
  generated by someone else's node are keys they hold, and could get the validator
  slashed.
- **Validation:**
    - `OperatorNode` checks the genesis hash, keys and proof shape;
    - staking arguments check `u32` bounds and the type of `blocked`;
    - `kick` dedupes and caps at 16;
    - `payeeArg` refuses `Controller` and unknown destinations;
    - `getEcdsaTextSigner` and `recoverEip191` require a `0x` EVM address.
- **Calls the chain would take the fee for and then refuse are refused before
  signing:**
    - `bond` from a pool member, and `pools.join` from an account that stakes
      directly: the chain keeps the two apart (`Restricted`);
    - `pools.join` below `MinJoinBond`;
    - `validate` below `MinCommission`;
    - `nominate` of a validator that blocks new nominations and is not already a target
      (`BadTarget`);
    - `kick` of a nominator whose only target would go (the runtime's call filter);
    - `bond` below both role minimums, or whose free balance after the fee (staking
      locks at most that) is; `bondExtra` and `rebond` that leave the bond below them;
      an `unbond` that leaves a nominator or validator bonded below its role's minimum
      (`InsufficientBond`). Unbonding everything goes through: the chain chills the
      stash;
    - `pools.nominate` of a validator that blocks new nominations and is not already
      one of the pool's targets (`BadTarget`).

  `nominate` and `pools.nominate` keep a current target that stopped validating, as the
  chain does, instead of refusing it.

  Argument errors still throw synchronously.
- **ECDSA accounts of a polkadot-js extension get a signer that refuses** with a clear
  error: the chain verifies ECDSA only as EIP-191 text from an EVM wallet, so their raw
  signature never verified.
- **The published package is tied to its commit.** The npm package is published with
  provenance (`--provenance`, OIDC), workflow actions are pinned by commit SHA, the
  publish job gets only the permissions it uses and no dependency cache, and CI's secret
  scan runs a pinned TruffleHog release instead of its `main` branch.

### Fixed

- `polkadot-api` 3.3.0 (peer `^3.3.0`), with `metadata-builders` 0.15.2,
  `substrate-bindings` 0.21.2 and `tx-utils` 0.6.2. In 3.1.0, a client that
  connected while the finalized block was the one carrying a `setCode` never
  became usable: no finalized block, no query and no transaction resolved, even
  after finality moved on. 3.2.2 and later connect normally.
- The ed25519 text signer accepts runtime spec 21, which adds the
  `CheckValidatorCandidacy` transaction extension. It encodes to nothing, so the
  signed bytes are unchanged; `signingPayload` drops it (and any extension in
  `ZERO_SIZED_EXTENSIONS`) before checking the list, and still refuses any other
  extension it does not know.

## [0.14.0] - 2026-11-08

### Added

- **Payment verification with the recipient's viewing key**, for a backend
  that confirms a payment without holding a key that can spend:
    - `readPaymentSlip(slip, key)`: opens an `orbslip1:` slip and its note's
      memo, checks the note is the recipient's (directly or through its stealth
      address), recomputes the commitment and verifies a sender address claim.
      Returns amount, asset, commitment, leaf index, tx hash and the sender
      (`anonymous`, `pseudonym` or a verified `address`), or null.
    - `verifyPayment(slip, { key, tree, expected })`: the same, plus the
      expected asset and exact amount, and the commitment's presence in the
      note tree (`tree` is `client.privacy`). A node that cannot answer throws,
      so an order is retried rather than rejected.
    - `encodeViewingKey` / `decodeViewingKey`: the `orbview1:` export a recipient
      hands such a backend (viewing secret key + owner key, checksummed).
    - Safe on untrusted input: a malformed, oversized or forged slip returns
      null (`not-for-you`) and never throws; a misconfigured key or expectation
      throws `TypeError` before the node is queried; the node is queried last,
      only for a slip that matches the order, and a nonsense answer throws.
  Pinned to the wallet's `importPaymentSlip` by vectors built from real notes
  (`tests/vectors/payment-verification.json`).

## [0.13.1] - 2026-11-04

### Fixed

- `formatBalance` and `formatORB` always render comma thousands and a dot
  decimal (`1,234.5 ORB`) instead of the runtime locale. Under fr-FR they showed
  `1 234,5 ORB`, an amount that `parseAmount` and amount inputs cannot read back.

## [0.13.0] - 2026-10-24

### Added

- `getEd25519TextSigner(address, sign)`: the `SubstrateSigner` of an ed25519 account
  for runtime spec 20, which accepts ed25519 only as `Ed25519Text` (`0x03`) or
  `Ed25519WrappedText` (`0x04`). The key signs a readable text the runtime renders
  again from the whole payload: the call, the recipient and amount of transfers, ORB
  shields and fee claims, and a non-zero tip. Call names come from the transaction's
  own metadata. The signature is checked locally and tagged by the form signed:
  `<Bytes>`-wrapped through an extension's `signRaw`, bare from a keypair.
- `Ed25519TextSignatureError`, and the text format itself: `textMessage`,
  `summaryLines`, `formatOrb`, `callNameFrom`/`callNameIn`, `signingPayload`,
  `wrapBytes`, `TAG_ED25519_TEXT`, `TAG_ED25519_WRAPPED_TEXT`.

### Changed

- **Breaking:** `connectInjectedExtension` gives ed25519 accounts a `txCreator` that
  signs the transaction text through the account's own `signBytes`. The extension's
  creator signs the raw payload (`0x00`), which spec 20 refuses. Other account types
  are unchanged.

## [0.12.0] - 2026-10-16

### Added

- `PRECOMPILE_ADDR.BALANCES` (`0x…0802`), `BALANCES_SEL` and the Balances
  precompile's entry in `KNOWN_PRECOMPILES`.
- `CryptoPrecompiles.sha3Fips256`: the `0x0400` precompile under its real name,
  SHA3-256 as standardised in FIPS 202.
- `TreeSealedEvent` and its `ShieldedPoolEvent` variant;
  `UnshieldedEvent.changeEncryptedMemo` and `changeLeafIndex`.

### Fixed

- `PrivacyModule.getMerkleProof` returns the root the node sends with the path.
- The README lists both peers as required: the bundle imports them at load.
- The `ShieldedPoolPrecompile` docs: `shield` is dispatched from the
  precompile's own account, so the `Shielded` event's `depositor` is that
  account. The `OrbinumClient` example no longer uses `NoteBuilder`, which is
  not part of this package, and shields asset `0`.

### Removed

- **Breaking:** `CryptoPrecompiles.keccak256`. It called `0x0400`, which
  returns SHA3-256 (FIPS 202), not Ethereum's Keccak-256. Use `sha3Fips256` for
  the precompile, or `keccakAsU8a` from `@polkadot/util-crypto` for Keccak-256.
- **Breaking:** `circuitsBaseUrl` on `OrbinumClientConfig` and
  `ClientProviderConfig`. No code read it; point the proof generator's artifact
  provider at a mirror instead.

## [0.11.2] - 2026-10-14

### Added

- `ShieldedPoolModule.isKnownRoot(root, { minBlocksLeft })`: whether the
  runtime accepts `root` as a spend's anchor, as `is_known_root` decides it —
  the active root, a historic root whose retention window covers
  `minBlocksLeft` more blocks, or a sealed tree's final root. Every insert's
  root is kept for `RootRetentionBlocks`, so a wallet can prove against the
  tree at the size its indexer has, and check that root before proving.

## [0.11.1] - 2026-10-14

### Fixed

- The ISMP module no longer uses Node's `Buffer`, which browsers and web
  workers lack: importing the package in a worker threw `Buffer is not
  defined`. Keys and commitments are unchanged.

## [0.11.0] - 2026-10-13

Hardening for runtime spec 19: spends can no longer be signed through this SDK,
spend arguments are validated before encoding, the RPC transport and decoders
are bounded, and connecting to a runtime older than spec 19 fails. Legacy and
dead code is gone.

### Security

- `signAndSubmitTx` and `SubstrateClient.signAndSubmit` refuse to sign a
  `ShieldedPool.private_transfer` or `unshield`, alone or nested in another
  call (a batch, `Sudo.sudo`): the runtime rejects a signed spend only after
  the extrinsic, and with it the signer next to the nullifiers, reached the
  node. Hosts with their own signing path can apply the same check with the
  exported `assertNotSignedSpend`.
- `unshieldCallArgs` / `privateTransferCallArgs` validate every argument before
  encoding (`assertUnshieldParams`, `assertPrivateTransferParams`): 32-byte
  nullifiers and commitments, canonical roots, exactly two inputs and two
  outputs, a non-empty proof, u32 / u128 ranges.
- `OrbinumClient.connect` refuses a runtime older than `MIN_SPEC_VERSION` (19)
  and closes the connection it opened.
- JSON-RPC over HTTP: every attempt has a timeout (`timeoutMs`, default 30 s),
  a server `Retry-After` is capped at `maxBackoffMs`, and a batch response
  that is not an array is refused.
- `accountIdHexToSs58` refuses non-hex input instead of encoding it as zero
  bytes; `hexToBigint` accepts only 0x-prefixed hex.
- Bounded inputs: decoded runtimes are cached up to 16 at a time;
  `EvmExplorer.getLatestBlocks` / `getTransactionsByAddress` read at most 1000
  blocks; `getTokenTransfers` / `getTokenBalance` refuse a holder that is not an
  H160; `decodePaymentSlip` and `decodeNoteDisclosureKey` refuse oversized input
  before hashing or parsing.

### Changed

- `MIN_GASLESS_FEE` is renamed `MIN_SPEND_FEE`, after the runtime constant
  `ShieldedPool.MinSpendFee` it mirrors.
- `isNativeAsset` takes an id, not an optional one: a missing id is no longer
  read as native, and neither is an empty or padded string.

### Removed

- `PrivateTransferInput.commitment`: an input is its nullifier only, so the
  spent note's commitment never reaches the host.
- `ShieldedPoolPrecompile.buildShieldCalldata`; `shield` and
  `estimateShieldGas` build the calldata themselves.
- The precompile ABI types and decoders no call uses: `address`, `bool`,
  `string`, `bytes32[]`, `address[]`, `bytes[]`, and `decodeAddress`,
  `decodeBool`, `decodeBytes`, `decodeString`.
- `RpcV2Module`, unused: `OrbinumClient` exposes `chain` and `privacy`
  directly.
- `formatBalance`'s numeric second argument; pass `{ decimals }`.

## [0.10.0] - 2026-10-13

**Breaking** — for runtime spec 19 / transaction version 7: the relayer layer
is gone. Spends are accepted only unsigned, every spend's fee is credited to
the block author's validator account, and the validator claims it with
`claim_fees`. The EVM precompile keeps `shield` only. The SDK supports runtime
spec 19 and later only: decoding of earlier blocks, calls, events and calldata
is removed.

### Added

- `ShieldedPoolModule.claimFees(params, signer, options?)` →
  `ShieldedPool.claim_fees(asset_id, amount)`: pays the signer's own pending
  fees to the signer. `ClaimFeesParams`; amounts above the pending balance fail
  with `InsufficientPendingFees` (classified `amount`).
- `ShieldedPoolModule.pendingFees(account, assetId)` reads
  `ShieldedPool.PendingFees` (SS58 or AccountId32 hex) as a `bigint`.
- `ShieldedPoolModule.minSpendFee()` reads the runtime constant
  `ShieldedPool.MinSpendFee`.
- Events `FeeCredited` and `FeesClaimed` (`FeeCreditedEvent`,
  `FeesClaimedEvent`, `ShieldedPoolEvent` variants) and `ClaimFeesArgs`;
  `mapExtrinsicArgs` maps `claim_fees`, `mapZkEventData` maps `feeCredited` /
  `feesClaimed`.

### Changed

- `ShieldedPoolModule.privateTransfer(params, options?)` and
  `unshield(params, options?)` take no signer and always submit unsigned: the
  runtime refuses a signed spend with `BadOrigin`. The second argument is now
  the submit options.
- `MIN_GASLESS_FEE` mirrors `ShieldedPool.MinSpendFee` (a runtime constant,
  0.001 ORB).
- `ShieldArgs.proof` / `circuitVersion` and `ShieldOperation.proof` /
  `circuitVersion` are required.
- `mapExtrinsicArgs` maps `private_transfer` to `merkle_roots` only.
- `decodePrecompileCalldata` decodes `shield(uint32,bytes32,bytes,bytes,uint32)`
  only, and always returns its `circuitVersion`; `PrecompileMethod` is
  `'shield'`.
- `addressToFieldElement` accepts unshield v3 only and always hashes the
  recipient with `blake2_256`; any other version throws.
- `EvmBlock.miner` is the zero address from spec 19: priority tips go to the
  author's validator account.

### Removed

- `OrbinumClient.relayerStatus`, `RelayerStatusModule` and `RelayerInfo` (the
  `relayer_*` RPCs no longer exist).
- `ShieldedPoolModule.claimRelayFees`, `ClaimRelayFeesParams`.
- `ShieldedPoolPrecompile.privateTransfer`, `unshield`, `claimRelayFees`, their
  `build*Calldata` and `estimate*Gas` methods, and the exported
  `buildPrivateTransferCalldata`, `buildUnshieldCalldata`,
  `buildClaimRelayFeesCalldata`.
- Classification of the relayer errors `RelayerNotRegistered`, `NotRegistered`
  and `TooManyCommits`, and of `CommitmentNotFound` and `AssetIdMismatch`,
  which the pallet no longer has (now `unknown`).
- `CURRENT_CIRCUIT_VERSION`: a note's spend circuit version is the chain's
  active transfer/unshield version, read at build time, not a constant.
- Support for runtime specs before 19:
  - `CommitRelayArgs`, `ClaimRelayFeesArgs`, `RelayFeesClaimedEvent` and the
    `commitRelay` / `claimRelayFees` / `RelayFeesClaimed` union variants;
  - `mapExtrinsicArgs` for `commit_relay`, `claim_relay_fees` and the
    single-root `private_transfer` (`merkle_root`); `mapZkEventData` for
    `relayFeesClaimed`;
  - the precompile selectors `shield(uint32,bytes32,bytes)` (`0x9feb22ea`),
    both `privateTransfer`, `unshield`, `commitRelay` and `claimRelayFees` from
    `KNOWN_PRECOMPILES` and the decoder; `SP_SEL.PRIVATE_TRANSFER`, `UNSHIELD`,
    `COMMIT_RELAY`, `CLAIM_RELAY_FEES`;
  - the circuit v1 and v2 unshield recipient rules (`addressToFieldElement`
    throws for them).

## [0.9.0] - 2026-10-10

Note disclosures can no longer claim a value inflated by the field modulus, and
recipient viewing keys can be required to lie in the prime-order subgroup.

### Added

- `unpackSubgroupViewingKey`: unpacks a recipient viewing key and also refuses
  points outside the prime-order subgroup (mixed-order `P + T`), on top of
  `unpackUsableViewingKey`'s identity and small-order checks. `isInPrimeSubgroup`
  is the underlying `[N]·P = O` test (noble's torsion check).

### Fixed

- `createNoteDisclosureKey` / `decodeNoteDisclosureKey`: every field is
  range-checked (`value` u128, `assetId` u32, `ownerPk`, `blinding`,
  `commitment` in `[0, BN254_R)`) and fields must be 0x-prefixed hex of at most
  64 digits. Poseidon reduces inputs mod r, so a key carrying `value + r` (or a
  negative value) verified against the same commitment: the holder of a
  1-planck note could disclose ~2^254. Create throws `RangeError`; decode
  returns `null`. A disclosure proves knowledge of the preimage, not ownership.
- `sealPaymentSlip`: the recipient viewing key must be in the prime-order
  subgroup (`unpackSubgroupViewingKey`); a mixed-order key is refused.

## [0.8.0] - 2026-10-09

**Breaking** — for runtime spec 18 / transaction version 6: a private transfer
proves each input against its own root, so it can spend notes from two trees.
Also: unshield v3 recipients, a busy proof RPC that is retried and never read
as a ghost note, and Merkle paths a wallet builds itself.

### Added

- `protocol/merkle`: Merkle paths a wallet builds itself, so no node learns
  which note it spends. `blockPath` (the 6 lower levels, from a block's 64
  leaves), `SubtreeRootTree` (the 14 upper ones, from level-6 subtree roots,
  remembering subtrees of final blocks), `buildLocalPath` (both, checked against
  the tree's block root and the anchoring root; `LocalPathMismatchError`
  otherwise), `verifyPath`, `zeroHash`, `hashPair`, `BLOCKS_PER_TREE`. Same hash
  and zero ladder as the pallet; equal to the node's path byte for byte. Every
  leaf and root must be a canonical field element and a tree holds at most
  `BLOCKS_PER_TREE` roots: an untrusted value is refused, never reduced into
  another.
- `PrivacyModule.getSubtreeRoots(treeId, start, count)` (`privacy_getSubtreeRoots`,
  node runtime API v4) and `RpcV2SubtreeRoots`. The node's answer is checked
  against the request before it is returned (`InvalidSubtreeRootsError`: level,
  tree, start, tree size, root count, canonical roots); a busy node is retried.

## [0.7.1] - 2026-10-05

### Changed

- `SubstrateClient` delegates decoding to three modules: `runtimeDecoders`
  (metadata and decoders per runtime), `eventRecords` (`System.Events` →
  `EventRecord`) and `blockInfo` (block time and author from raw bytes). The
  connected runtime's metadata is now fetched once for both decoders (it was
  fetched by each), and each decoder is built on first use.

### Fixed

- `assertShieldParams` checks the commitment is 32 bytes of hex, so the pallet
  call refuses what the precompile calldata already did; before, a malformed
  commitment reached PAPI's codec.
- **A block decoded with another runtime's metadata.** `getDynamicBuilder` and
  `getExtrinsicDecoder` cached the metadata seen at connect, so a block from
  before an upgrade (or after one, in a long-lived session) misdecoded or
  failed: at spec 17, every earlier `shield`. Both now take an optional
  `blockHash` and decode with that block's runtime, fetched once per
  `spec_version`; `queryBlockEvents` passes its hash. Without a hash they keep
  the runtime the client connected under.

## [0.7.0] - 2026-10-05

**Breaking** — for runtime spec 17: a shield carries a proof that its note is worth
exactly the deposit.

### Changed

- **`ShieldParams`** gains `proof: Uint8Array` and `circuitVersion: number`, and
  `ShieldBatchItem` is now `ShieldParams`. `ShieldedPoolModule.shield` and
  `shieldBatch` pass both.
- **Precompile shield** is `shield(uint32,bytes32,bytes,bytes,uint32)` —
  `SP_SEL.SHIELD` = `0xf25897e0` (was `0x9feb22ea`). `buildShieldCalldata` and
  `estimateShieldGas` encode the proof and version.
- `decodePrecompileCalldata` reads both shield ABIs and adds `circuitVersion` for
  the new one; the pre-proof selector stays in its table so history still
  decodes. The extrinsic mapper adds `proof` and `circuit_version` to shield and
  `shield_batch` entries (absent before spec 17).
- Every shield path — `shield`, `shieldBatch` and `buildShieldCalldata` —
  refuses before building the call an asset past `u32`, an amount outside
  `1..u128`, a malformed memo, an empty proof or a circuit version past `u32`,
  naming the field (`shieldBatch.items[1].proof`).

### Added

- **`shieldCallArgs(params)` / `shieldBatchCallArgs(params)`**: the arguments
  `ShieldedPoolModule` submits, validated, for a host that submits through its
  own PAPI flow — so it encodes what the module does instead of a copy.
- `CircuitId.Shield` (3).
- `AssetNotSupported` classified as an `asset` error: the pool moves only the
  native asset.

### Fixed

- **A failed signed call lost its error name.** `TxResult.error` read
  `Module(ShieldedPool)`, so `classifyChainError` saw no name and every on-chain
  rejection classified as `unknown`. It is now `Module(<Pallet>.<Error>)`, and
  `extractPalletError` reads that form.
- **`shieldBatch` never encoded.** It passed the operations as a bare array of
  objects with a string `amount`; the call takes `{ operations }` of tuples with a
  `u128`. Each entry is now a tuple in argument order.

### Security

- `pnpm audit` is clean: `pnpm.overrides` lift `deepmerge-ts` and `esbuild`,
  both reached only through the `polkadot-api` CLI, a dev dependency.

## [0.6.0] - 2026-09-28

**Breaking** — for runtime spec 16, with every compatibility shim removed:
`claimShieldedFees`, `CircuitId.ValueProof`, `RECOVERED_TX_RESULT` and
`evmAddressToAccountId` are gone, `addressToFieldElement` needs the circuit
version, and new notes are v2.

### Added

- **`memoHash(memos)`** — the `memo_hash` public input of the v2 transfer and
  unshield circuits: blake2_256 over the SCALE-encoded memo list, little-endian,
  reduced mod BN254 `r`. It binds the encrypted memos to the proof, so a copy of a
  spend with swapped memos no longer verifies. Byte-for-byte identical to what
  the chain derives (`statement::memo_digest`, reduced mod r); the test vectors
  are shared with the node and `@orbinum/wallet-sdk`.
- **Public relay fee claim (runtime spec 16).** `ShieldedPoolModule.claimRelayFees`
  (`claim_relay_fees`, signed, no note or proof) and, on the precompile,
  `ShieldedPoolPrecompile.claimRelayFees` / `buildClaimRelayFeesCalldata` /
  `estimateClaimRelayFeesGas` (`claimRelayFees(uint32,uint256)`, `0x2a3274dd`).
  The pallet pays the account of the caller's registered EVM address, or the
  caller when unregistered.
- **Relayer selectors and decoders:** `SP_SEL.COMMIT_RELAY` (`0xc9b235ff`) and
  `SP_SEL.CLAIM_RELAY_FEES`; `decodePrecompileCalldata` names both.
- **Pool rejection codes.** `extractPoolRejection(raw)` reads `Custom error: N`
  from a refused unsigned spend and `poolRejectionKind(raw)` maps it (and
  `Stale` / `Payment`) to a `PalletErrorKind`; `classifyChainError` falls back to
  them. New pallet names: `RelayerNotRegistered`, `NotRegistered`,
  `TooManyCommits`.
- **Claim parameters are checked the same on both paths.** `claimRelayFees`
  (pallet) and `buildClaimRelayFeesCalldata` (precompile) share one check:
  `assetId` a u32 and `amount` in `1..2^128-1`. The pallet path used to accept an
  out-of-range asset id or amount and fail only at encoding.
- **Extrinsic and event mappers follow spec 16.** `mapExtrinsicArgs` names
  `private_transfer`'s `asset_id` / `fee` / `circuit_version`, `unshield`'s `fee`
  / change note / `circuit_version`, `commit_relay`, `claim_relay_fees`, and
  zk-verifier `retire_version` / `unretire_version` / `purge_circuit`.
  `mapZkEventData` maps `Unshielded`'s change note, `TreeSealed`,
  `RelayFeesClaimed`, `VersionRetired` / `VersionUnretired`, `CircuitPurged` and
  `BatchVerificationKeysRegistered`.
- **Spec-16 pallet types:** `CommitRelayArgs` / `ClaimRelayFeesArgs` in
  `ShieldedPoolCall`, and `RelayFeesClaimedEvent` in `ShieldedPoolEvent`.

### Removed

- **`claimShieldedFees`** — builders (`buildClaimShieldedFeesCalldata`,
  `ClaimShieldedFeesParams`), its `0x88d9deba` selector and its decoder: the call
  is gone in runtime spec 16 and was never called on-chain, so
  `decodePrecompileCalldata` returns null for it.
- `'shieldBatch'` from `PrecompileMethod`: the precompile has no such selector,
  so it was never produced.
- **`CircuitId.ValueProof`** (6): the circuit is retired on-chain and
  `@orbinum/circuits` 0.15.0 no longer ships it. `CircuitId` is now
  `{ Transfer: 1, Unshield: 2 }`.
- The unexported, unused pallet-zk-verifier call and event types, which had
  fallen behind the pallet (no retire / unretire / purge).
- **`ZkVerifierCircuitVersionInfo.proofSystem` / `historicalVersions`,
  `ZkVerifierVkHash.stats`** and the `ZkVerifierVersionStats` /
  `ZkVerifierHistoricalVersion` types: the node's `zkVerifier_*` RPC returns
  none of them, and the module filled them with constants.
- **`RECOVERED_TX_RESULT`**: use `recoveredTxResult(txHash)`, which keeps the
  hash.
- **`evmAddressToAccountId`** (Ethereum's prefix padding): no Orbinum account
  is formed that way; `evmToImplicitSubstrate` is the runtime's mapping.
- Mapper aliases for names the chain does not use: the `deposit`, `withdraw`,
  `merkleroot` and `privatetransfer` events, the `transfer` call, and alternate
  field names.

### Fixed

- **`mapZkEventData` no longer maps `balances.Deposit` / `Withdraw` as shielded
  events.** It keys on the method name alone, and its `deposit` / `withdraw`
  aliases for `Shielded` / `Unshielded` swallowed the balances events (fee
  refunds and withdrawals) with the wrong fields. `Withdraw` now reaches the
  balances mapping.

### Changed

- **`CURRENT_CIRCUIT_VERSION` = 2.** New notes are created under the memo-bound
  transfer / unshield circuits; v1 notes keep their stamp and spend under v2.
- **`addressToFieldElement(address, circuitVersion)`** — circuit v2 binds the
  unshield recipient as `blake2_256(accountId32)` little-endian mod `r`. v1's raw
  `mod r` maps an account `R` and its alias `R ± r` to the same scalar, which let
  a copier redirect a pending unshield to an account nobody controls. The version
  is required — the one you prove with; any version other than 1 or 2 throws
  rather than guessing a rule.

## [0.5.0]

### Added

- **`DeliveryConfirmedEvent`**, and a matching arm on `IsmpMessagingEvent` — runtime
  spec 14's `ismpMessaging.DeliveryConfirmed { commitment, relayer, height }`.

  This is the chain's own witness to an outbound POST landing, which it previously had
  none of: `PostRequestHandled` fires on the destination, so from local state a delivered
  message and one still in flight were the same thing. The protocol offers no reply path —
  upstream #840 removed `PostResponse` — so the runtime proves delivery by reading the
  destination's `RequestReceipts` entry over a GET and verifying a state proof.

  `commitment` names the POST being confirmed, not the GET that proved it; those are
  different messages. `relayer` carries the same caveat as `RequestHandledEvent.relayer` —
  opaque bytes, not necessarily an account. `height` is the remote height the receipt was
  proven at.

  Note what it does not claim: the receipt read is the **coprocessor's**, so this proves
  Hyperbridge accepted and forwarded the message. Execution on the final chain is one hop
  further and is not witnessed here.

### Changed

- `IsmpMessagingEvent` now has eight arms, not seven. A consumer matching exhaustively over
  it will need the new case — which is the intended loud failure.

## [0.4.0] - 2026-09-10

### Added

- **The commitment of a request can be rebuilt off-chain** (`requestCommitment`,
  `encodePostRequest`, `encodeGetRequest`). This is what lets a caller join an
  event to the request it describes, and what a relayer must do to prove one.

  A commitment is `keccak256(abi.encode(request))` — **Solidity ABI, not
  SCALE**. `Request::encode()` is an inherent method that SHADOWS the SCALE
  `Encode` trait (`ismp-2606.1.0/src/router.rs:263`), so Rust reads as if it
  were SCALE while emitting 32-byte-word ABI output. Off-chain the difference
  is silent: a SCALE encoding hashes fine and yields a value the chain has
  never seen, surfacing much later as `UnknownRequest`.

  Two details a caller would otherwise get wrong, both verified against the
  pallet's own output rather than inferred:

  - **`source` and `dest` are the DISPLAY strings** — `"SUBSTRATE-orbi"`,
    `"KUSAMA-4009"` (`abi.rs:64-76`). Not SCALE variants. `ismp_queryRequests`
    returns exactly these, so its output is hashable as-is; converting to
    `{ type: 'Kusama', value: 4009 }` first breaks the hash.
  - **The GET field order is not the Rust struct's**: `source, dest, nonce,
    from, timeoutTimestamp, keys, height, context`.

  Pinned by tests against two vectors the runtime itself printed, plus the
  first real cross-chain read this chain performed. If an upstream bump changes
  the wire format they fail loudly instead of producing unmatchable hashes.

- **Reading Hyperbridge's ISMP child trie** (`childTrieProof`,
  `ISMP_CHILD_TRIE`, `commitmentKey`, `receiptKey`). For the coprocessor,
  `ismp-grandpa` records `state_root = child_trie_root`
  (`consensus.rs:142-150`) — verified live: a stored commitment equals
  Hyperbridge's `ismp.childTrieRoot` at that height, not its header's state
  root. So a GET against Hyperbridge can only prove keys inside that trie, and
  one for a global key such as `Ismp::Nonce` is unverifiable by construction.

  `childTrieProof` uses `ismp_queryChildTrieProof`, the RPC Tesseract itself
  uses. Two encoding traps are handled and documented: keys travel as arrays of
  bytes, not hex; and `proof` is a `Vec<u8>` containing a SCALE `Vec<Vec<u8>>`
  — decoding it per element yields one bogus node per byte.

  `receiptKey`'s absence is **not** proof of transit: the handler stores the
  receipt before the module callback and deletes it if the callback errs
  (`handlers/request.rs:112-125`), so a refused message and one in flight look
  identical from outside.

### Changed

- **Event types now match runtime spec 13**, which added twenty fields the SDK
  did not know about. `RequestDispatched` gains `nonce`, `timeoutTimestamp`,
  `bodyLen` and `kind`; `MessageReceived` and `MessageRejected` gain the
  sender's nonce and deadline (plus `bodyLen` on the rejection);
  `GetResponseReceived` gains `dest`, `height`, `nonce` and `timeoutTimestamp`;
  `RequestTimedOut` gains `kind`, `nonce`, `timeoutTimestamp` and `bodyLen`.
  Consumers on 0.3.0 compile today and read `undefined` from fields the chain
  is in fact emitting.

  New `RequestKind` (`'Post' | 'Get'`), carried by `RequestDispatched` and
  `RequestTimedOut`. The distinction is load-bearing: a POST is handed to a
  module on the destination and may be refused, a GET addresses storage and has
  no receiving module at all.

  `timeoutTimestamp` has **three** states and conflating any two is a bug: `0n`
  means never expires (upstream's explicit branch, **not** 1970), absent means
  the block predates spec 13, anything else is a real deadline.

  `GetResponseReceived.height` is the only genuine remote block number this
  pallet emits — an inbound POST carries no origin height, because its proof is
  verified against Hyperbridge's state rather than the origin's.

  On a GET, `RequestDispatched.to` is **our own** module id: the address the
  answer routes back to, not a recipient.

- **`relayer` on `PostRequestHandled` / `GetRequestHandled` is not necessarily
  an account.** The host takes whatever the submitter signed with, verbatim up
  to 32 bytes (`pallet-ismp/src/host.rs:351`). A relaying script can leave an
  ASCII tag there, so decide what it is before rendering it as an address.

- **Who answers a GET, on a Substrate chain.** The public relayer does not:
  Tesseract resolves GETs on Hyperbridge and delivers the response only to EVM
  sources (`tesseract/messaging/messaging/src/events.rs:314-336`, "Substrate
  sinks can't verify the mmr proof"). A `dispatch_get` from a Substrate chain
  goes unanswered unless something of yours carries the proof back. The chain
  verifies it either way — a relayer supplies bytes, not trust.

### Breaking

- `PostRequest.nonce`, `PostRequest.timeoutTimestamp`, `GetRequest.nonce`,
  `GetRequest.height` and `GetRequest.timeoutTimestamp` are now `bigint`. The
  chain declares them u64 and `number` silently loses precision past 2^53. The
  RPC hands them over as JSON numbers, so widen them (`BigInt(raw.nonce)`)
  before hashing — otherwise the commitment will not reproduce.

## [0.3.0] - 2026-09-08

### Added

- **ISMP types and a typed `ismp_*` client**, for the Hyperbridge cross-chain
  integration. `client.ismp` exposes request lookup by commitment, the height
  each counterparty channel has proven, and the ISMP event stream for a block
  range. Read-only: dispatching a message is an extrinsic, and a root-only one
  on this chain.

  Two shapes are modelled that a consumer would otherwise get wrong, both
  verified against a running node rather than inferred:

  - **A request comes back wrapped in its variant** — `[{ Post: { … } }]`, not
    flattened. Reading `result[0].source` yields `undefined`, so `IsmpRequest`
    is a union that forces narrowing first.
  - **A chain is named differently by each transport.** The `ismp_*` RPCs
    serialise a state machine as a string (`"KUSAMA-1000"`), while decoded block
    events give the SCALE enum (`{ type: 'Kusama', value: 1000 }`). Both are
    typed; assuming one silently reads `undefined` from the other.

  Event types cover all seven `ismpMessaging` variants and the seven `ismp`
  variants worth modelling — including the `commitment` that runtime spec 12
  added to `MessageReceived`, `MessageRejected`, `RequestTimedOut` and
  `GetResponseReceived`. Before that field existed an arrival could not be
  attributed to any message and an expiry could not be matched to what expired.

  `latestHeight` and `challengePeriod` return `null` rather than throwing when a
  channel is unknown: the RPC answers with an error code for absent state, which
  at the JSON-RPC layer is indistinguishable from a transport failure, and
  "not onboarded yet" is a normal state during setup.

## [0.2.0] - 2026-09-02

### Added

- **`UnsafeTx` is now exported**, along with `SubmitOptions` and a re-export of
  PAPI's `TxFinalizedPayload`. A consumer building transactions off the dynamic
  (unsafe) api can type them from here instead of re-declaring the shape.
  A private copy of that interface rots silently when polkadot-api renames a
  method: the app had one, and it is how the `signAndSubmit` → `createAndSubmit`
  mismatch below reached a wallet.

### Fixed

- Pinned `UnsafeTx` against PAPI's real `Transaction` at the type level
  (`tests/chain/unsafeTx.types.test.ts`), so a polkadot-api rename fails the
  typecheck instead of surfacing as `tx.<method> is not a function` when a user
  signs. `UnsafeTx` is hand-written — the unsafe api has no chain descriptors to
  instantiate PAPI's generic from — and `callUnsafeTx` reaches it through a cast,
  so nothing in the source compared the two. Each method is asserted separately,
  so a failure names the one that drifted.

- Corrected a `signAndSubmitTx` docstring still referring to
  `signSubmitAndWatch`, which polkadot-api 3 renamed to `createSubmitAndWatch`.

## [0.1.0] - 2026-09-01

First release. The public Orbinum protocol package: everything a consumer needs to read the
chain, build a payment slip, or verify a note disclosure — and **nothing that
can spend**.

### Added

#### Chain access

- **`OrbinumClient`** and `OrbinumClientProvider` — the entry point, composing
  the modules below over one connection.
- **`SubstrateClient`** — PAPI wrapper with raw JSON-RPC, HTTP batching for
  high-throughput backfill, unsafe transaction building, and submission with or
  without watching.
- **`EvmClient`** and **`EvmExplorer`** — the EVM side: blocks, transactions,
  logs, token transfers.
- Pallet modules: **`ShieldedPoolModule`** (shield / unshield / private transfer
  / fee claim), **`ZkVerifierModule`** (circuit versions and VK hashes),
  **`RelayerStatusModule`**, **`ChainModule`**, **`PrivacyModule`**.
- **`ShieldedPoolPrecompile`** and **`CryptoPrecompiles`** — the EVM route into
  the same pallet, plus `decodePrecompileCalldata` and `getPrecompileLabel` for
  reading someone else's call.
- Transaction helpers: `signAndSubmitTx`, `toTxResult`, `feePaidFrom`, and the
  connection-loss recovery pair `isConnectionLossError` / `txLandedAfterError` —
  a WebSocket that drops between submit and finalization must not be reported as
  a rejection, because the user then retries and double-spends.
- Chain error classification: `classifyChainError`, `extractPalletError`,
  `isAlreadySpentError`, `isGhostNoteError`.

#### Protocol (the public half)

- **Payment slip** — `sealPaymentSlip` / `openPaymentSlip` and its codec: the
  sealed handoff a dapp gives a wallet. Sealing generates its own ephemeral
  keypair and refuses a caller-supplied one; both directions reject low-order
  viewing keys, which would collapse the ECDH secret to eight enumerable values.
- **Note disclosure** — `createNoteDisclosureKey` / `decodeNoteDisclosureKey`:
  an `orbdisc:` string proving what a note holds **without granting any power to
  spend it**. Decoding recomputes the Poseidon commitment, so a forged or edited
  key fails rather than decoding into a lie. This is the capability written for
  third parties: an auditor, an exchange, a quest verifier.
- **Memo wire format** — `MemoFormat`, `ENCRYPTED_MEMO_SIZE`, `bytesToBjjScalar`.
  The chain stores a memo as an opaque 180-byte blob, so this defines its size
  and what counts as well-formed. Sealing and opening one are custody and are
  not here.
- **Forest geometry** — `treeIdOf`, `isValidLeafIndex`, `LEAVES_PER_TREE`. Pure
  arithmetic over a leaf index, which is public on chain.
- Public note vocabulary: `ScanCommitment`, `NoteFacts`, `MerkleTreeInfo`,
  `CURRENT_CIRCUIT_VERSION`.

#### Foundation

- Encoding: hex, bytes, base64 and base64url, `bigintTo32Le` and its inverses,
  and the `commitmentHexOf` / `leHexToBigint` pair — the little-endian form
  every index into a note is keyed by. Reaching for big-endian produces a
  well-formed string that matches nothing, silently.
- Addresses: EVM ↔ Substrate conversion, SS58, unified accounts, and the
  circuit's own address mapping (`addressToFieldElement`).
- Signers: `getSubstrateSigner` (raw keypair), `getSubstrateSignerFromExtension`
  (browser wallet), and the `hasInjectedExtensions` guard they pair with — which
  returns "none" instead of throwing in React Native, Node, or an extension's
  own service worker, where `window.injectedWeb3` does not exist.
- Curve primitives: `fastMulBase`, `fastMulPoint`, `unpackUsableViewingKey`.
- Capability guards: `requireSubtleCrypto`, `requireRandomValues`, and the
  `MissingCryptoError` they throw — so a host that lacks WebCrypto learns which
  capability is missing, instead of a `TypeError` from deep inside a call.
- Balance formatting and amount parsing.

### Security

- **This package cannot spend.** It has no key derivation, no note decryption,
  no vault and no proof witness — that code is not in it. What is here either
  reads public chain data, marshals fields the caller supplies (a proof arrives
  already made; `ShieldedPoolModule.unshield` relays it into an extrinsic rather
  than creating it), or is pure encoding and curve arithmetic.

- The only HKDF use is the payment slip's own cipher key, under the
  `orbinum-payment-slip-v1` domain, and that derivation is not exported. The
  slip's ephemeral keypair is generated internally and a caller-supplied one is
  refused, which is what keeps the 8-byte nonce suffix safe: every envelope
  encrypts under a different key, so the (key, nonce) pair ChaCha20-Poly1305
  requires to be unique cannot repeat.

- Both slip directions reject low-order viewing keys. BabyJubJub has a cofactor
  of 8, so a point from the small subgroup collapses the ECDH secret to at most
  eight values an interceptor can simply try — and the all-zero packed value is
  one of them, which the usual all-zero check does not catch because it is a
  legitimate order-4 point rather than the neutral element.


### Notes

- 113 runtime exports and 81 types. ESM and CommonJS, with declarations for both.
- Node 22+, or a browser / React Native runtime with `crypto.getRandomValues`.
  `crypto.subtle` is not needed — nothing here derives a key.
- `atob` must exist at import time — `poseidon-lite` decodes its round constants
  at module scope. React Native hosts polyfill it before importing.
- Peer dependencies: `polkadot-api` ^3.1.0, `@polkadot/util-crypto` ^14.
