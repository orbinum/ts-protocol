/**
 * The three spellings of an Orbinum account (a 20-byte EVM address, a 32-byte
 * AccountId32 and its SS58 form), the runtime's one mapping between them
 * (`AccountId32 = H160 ++ [0x00; 12]`, a suffix), Solana's spelling of an ed25519
 * account, and the circuit's encoding of a recipient. Every decode answers null
 * rather than throwing: an address is ordinary input.
 */
export { isEvmAddress, normalizeEvmAddress, parseEvmAddress } from './evm';
export {
    accountIdHexToSs58,
    addressToAccountIdHex,
    isPalletAccount,
    isSubstrateAddress,
    ORBINUM_SS58_PREFIX,
    substrateSs58ToAccountIdHex,
} from './account';
export {
    evmToImplicitSubstrate,
    evmToMappedAccountHex,
    evmToSubstrate,
    implicitSubstrateToEvm,
    isImplicitEvmAccount,
    isUnifiedAddress,
    substrateToEvm,
} from './mapping';
export { solanaToSs58, ss58ToSolana } from './solana';
export { addressToFieldElement } from './circuit';
