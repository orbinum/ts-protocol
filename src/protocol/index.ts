/**
 * The public parts of the shielded-pool protocol, pure and offline: the memo wire
 * format and payment slip, note disclosure, forest geometry, locally built Merkle
 * paths, bound spends and payment verification. Note construction, ephemerals, key
 * derivation and proving carry the spending key and live in the wallet. This layer
 * imports `foundation` by its sub-barrels (`encoding`, `crypto`, `address/evm`), never
 * the whole barrel: the WASI verifier bundles protocol alone, and the address codecs
 * would drag `@polkadot/util-crypto` into it.
 */
export {
    BOUND_SPEND_DOMAIN,
    assertBoundAction,
    assertPrivateCallAuthorized,
    assertPrivateCallRequest,
    assertPrivateCallTerms,
    boundActionArg,
    boundSpendDigest,
    callAccountAddress,
    decodeBoundAction,
    encodeBoundAction,
    PRIVATE_CALL_AUTH_VALIDATOR,
    PRIVATE_CALL_MAX_GAS,
    PRIVATE_CALL_MAX_INPUT,
    PRIVATE_CALL_MAX_STEPS,
    privateCallAuthDigest,
    privateCallGasLimit,
    privateCallIntrinsicGas,
    privateCallMinFee,
    signPrivateCall,
} from './bound';
export type {
    BoundAction,
    FieldKey,
    PrivateCallAuthorized,
    PrivateCallRequest,
    PrivateCallStep,
    PrivateCallTerms,
    PrivateStakingAction,
} from './bound';
export { createNoteDisclosureKey, decodeNoteDisclosureKey } from './disclosure';
export type { NoteDisclosure, NoteDisclosureInput } from './disclosure';
export { isValidLeafIndex, LEAVES_PER_TREE, treeIdOf } from './forest';
export {
    decodePaymentSlip,
    ENCRYPTED_MEMO_SIZE,
    encodePaymentSlip,
    MEMO_FORMAT_HANDSHAKE,
    MEMO_FORMAT_OFFSET,
    MEMO_FORMAT_TAGGED,
    MEMO_TAG_OFFSET,
    MEMO_TAG_SIZE,
    memoFormatOf,
    memoHash,
    openPaymentSlip,
    PAYMENT_SLIP_SCHEME,
    QR_SINGLE_CODE_MAX_CHARS,
    sealPaymentSlip,
} from './memo';
export type { MemoFormatByte, PaymentSlipFields } from './memo';
export {
    blockPath,
    BLOCKS_PER_TREE,
    buildLocalPath,
    hashPair,
    LEAVES_PER_BLOCK,
    LocalPathMismatchError,
    MERKLE_DEPTH,
    SUBTREE_LEVEL,
    SubtreeRootTree,
    verifyPath,
    zeroHash,
} from './merkle';
export { isServerBusyError, SERVER_BUSY_CODE, SERVER_BUSY_TEXT } from './node-errors';
export {
    checkPaymentProof,
    claimedViewingKey,
    COMMITMENT_MEMOS_PREFIX,
    COMMITMENT_TO_LEAF_INDEX_PREFIX,
    commitmentLeafIndexKey,
    commitmentMemoKey,
    decodePaymentAddress,
    decodePaymentProof,
    decodePrivacyAddress,
    decodeSenderClaim,
    decodeViewingKey,
    deriveSenderAddressBlinding,
    encodeCommitmentMemo,
    encodePaymentProof,
    encodePrivacyAddress,
    encodeSenderAddress,
    encodeSenderPseudonym,
    encodeViewingKey,
    isOwnedBy,
    isValidSenderPseudonym,
    memoEncryptionKey,
    memoEphPk,
    memoViewTag,
    memoViewTagMatches,
    noteCommitment,
    ownerPkPoint,
    PAYMENT_PROOF_SCHEME,
    PRIVACY_ADDRESS_SCHEME,
    readPaymentSlip,
    SENDER_PSEUDONYM_MAX,
    senderAddressClaim,
    stealthOwnerPk,
    stealthScalar,
    verifyPayment,
    verifyPaymentProof,
    VIEWING_KEY_SCHEME,
} from './payment';
export type {
    ExpectedPayment,
    Finality,
    NoteTreeLookup,
    PaymentAddress,
    PaymentProof,
    PaymentProofCheck,
    PaymentProofVerification,
    PaymentSender,
    PaymentVerification,
    PaymentViewingKey,
    ProvenPayment,
    ReceivedPayment,
    SenderAuth,
    SenderClaim,
    VerifiedPayment,
} from './payment';
export type { MerkleTreeInfo, NoteFacts, ScanCommitment } from './types';
