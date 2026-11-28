/**
 * The bottom layer: encodings, curve and field primitives, text formatting and
 * address handling. Nothing here imports another layer.
 */
export {
    base64UrlDecode,
    base64UrlEncode,
    bigintTo32Be,
    bigintTo32Le,
    bigintTo32LeArr,
    bytesToBigintLE,
    commitmentHexOf,
    ensureHexPrefix,
    fromBase64,
    fromHex,
    hexToBigint,
    hexToNumber,
    isHexOfLength,
    leHexToBigint,
    scalarToHex,
    toBase64,
    toHex,
} from './encoding';
export {
    BABYJUB_SUBORDER,
    BN254_R,
    MissingCryptoError,
    requireRandomValues,
    requireSubtleCrypto,
    unpackSubgroupViewingKey,
    unpackUsableViewingKey,
} from './crypto';
export type { CryptoKey } from './crypto';
export {
    formatAmountPlain,
    formatBalance,
    formatORB,
    parseAmount,
    shortHash,
    truncateMiddle,
    urlOrigin,
} from './text';
export type { FormatOptions } from './text';
export {
    accountIdHexToSs58,
    addressToAccountIdHex,
    addressToFieldElement,
    evmToImplicitSubstrate,
    evmToMappedAccountHex,
    evmToSubstrate,
    implicitSubstrateToEvm,
    isEvmAddress,
    isImplicitEvmAccount,
    isPalletAccount,
    isSubstrateAddress,
    isUnifiedAddress,
    normalizeEvmAddress,
    ORBINUM_SS58_PREFIX,
    parseEvmAddress,
    solanaToSs58,
    ss58ToSolana,
    substrateSs58ToAccountIdHex,
    substrateToEvm,
} from './address';
