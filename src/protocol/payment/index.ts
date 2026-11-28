/**
 * Payment verification for a backend that confirms a payment without a key that
 * can spend: from the payer's `orbproof1:` proof with the recipient's public address
 * (`verifyPaymentProof`), or from a payment slip with the recipient's viewing key
 * (`verifyPayment`). The formulas a wallet and a verifier both compute (commitment,
 * owner and stealth keys, memo keys, sender claims, the address) are defined here
 * once and pinned to real notes by `tests/vectors/payment-*.json`.
 */
export {
    decodePaymentAddress,
    decodePrivacyAddress,
    decodeViewingKey,
    encodePrivacyAddress,
    encodeViewingKey,
    isOwnedBy,
    ownerPkPoint,
    PRIVACY_ADDRESS_SCHEME,
    stealthOwnerPk,
    stealthScalar,
    VIEWING_KEY_SCHEME,
} from './keys';
export type { PaymentAddress, PaymentViewingKey } from './keys';
export {
    claimedViewingKey,
    decodeSenderClaim,
    deriveSenderAddressBlinding,
    encodeSenderAddress,
    encodeSenderPseudonym,
    isValidSenderPseudonym,
    memoEncryptionKey,
    memoEphPk,
    memoViewTag,
    memoViewTagMatches,
    noteCommitment,
    SENDER_PSEUDONYM_MAX,
    senderAddressClaim,
} from './note';
export type { PaymentSender, SenderAuth, SenderClaim } from './note';
export { decodePaymentProof, encodePaymentProof, PAYMENT_PROOF_SCHEME } from './proof';
export type { PaymentProof } from './proof';
export {
    checkPaymentProof,
    COMMITMENT_MEMOS_PREFIX,
    COMMITMENT_TO_LEAF_INDEX_PREFIX,
    commitmentLeafIndexKey,
    commitmentMemoKey,
    encodeCommitmentMemo,
    readPaymentSlip,
    verifyPayment,
    verifyPaymentProof,
} from './verification';
export type {
    ExpectedPayment,
    Finality,
    NoteTreeLookup,
    PaymentProofCheck,
    PaymentProofVerification,
    PaymentVerification,
    ProvenPayment,
    ReceivedPayment,
    VerifiedPayment,
} from './verification';
